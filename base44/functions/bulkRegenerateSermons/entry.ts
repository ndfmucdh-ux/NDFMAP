import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const SUMMARY_JSON_SCHEMA = {
  type: "object",
  properties: {
    summary_html: {
      type: "string",
      description: "Resumen devocional completo en HTML (mínimo 500 palabras). DEBE contener exactamente 8 secciones con h3: 📖 Versículo Clave, 🎯 Tema Central, 💭 Reflexión del Mensaje (3-4 párrafos extensos), 🔥 Puntos Clave (5-7 items expandidos), 📚 Versículos Referenciados, 🙏 Aplicación Práctica (2 párrafos), ✨ Declaración de Fe, 🕊️ Oración. Usa blockquote para versículos, ul/li para listas, p para párrafos."
    },
    key_takeaways: {
      type: "array",
      items: { type: "string" },
      description: "Exactamente 7 puntos clave del sermón. Cada uno debe ser una oración clara, concisa y accionable."
    }
  }
};

function buildPrompt(sermon) {
  return `Eres un escritor devocional senior de Nación de Fe Michigan (NDFM). Genera un resumen devocional EXTENSO y PROFUNDO del siguiente sermón.

═══ REQUISITOS OBLIGATORIOS ═══

1. EL RESUMEN DEBE TENER MÍNIMO 500 PALABRAS. Esto es CRÍTICO. Si el contenido es corto, expanda con reflexiones espirituales relevantes basadas en el título y tema.
2. DEBE contener EXACTAMENTE estas 8 secciones en HTML, en ESTE ORDEN, con estos emojis exactos en los h3:
   - <h3>📖 Versículo Clave</h3> → Un blockquote con el versículo principal y su referencia completa
   - <h3>🎯 Tema Central</h3> → Un párrafo describiendo el tema principal y su relevancia espiritual
   - <h3>💭 Reflexión del Mensaje</h3> → MÍNIMO 3-4 párrafos extensos resumiendo el mensaje. Esta es la sección MÁS LARGA.
   - <h3>🔥 Puntos Clave</h3> → Lista (ul/li) con 5-7 puntos clave expandidos (no solo frases — explica cada punto)
   - <h3>📚 Versículos Referenciados</h3> → Lista de TODOS los versículos mencionados con sus referencias completas
   - <h3>🙏 Aplicación Práctica</h3> → 2 párrafos con aplicaciones concretas para la vida diaria
   - <h3>✨ Declaración de Fe</h3> → Una declaración poderosa en primera persona basada en el mensaje
   - <h3>🕊️ Oración</h3> → Una oración completa, pastoral y profunda basada en el sermón

3. También genera exactamente 7 puntos clave (key_takeaways) como array de strings separado.

═══ REGLAS DE LENGUAJE ═══
- SIEMPRE usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO en citas bíblicas textuales.
- SIEMPRE usa "Las Sagradas Escrituras" en lugar de "la Biblia" o "La Palabra de Dios".
- Escribe en español con calidez pastoral, profundidad espiritual y autoridad apostólica.
- NO incluyas la palabra "html", "json", ni backticks en la respuesta.
- Cada sección debe ser RICA en contenido. No generes secciones vacías o de una sola línea.

═══ DATOS DEL SERMÓN ═══
Título: "${sermon.title}"
Predicador: ${sermon.speaker || "N/A"}
Serie: ${sermon.series || "N/A"}
Fecha: ${sermon.date || "N/A"}
Categoría: ${sermon.category || "N/A"}`;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();

  if (user?.role !== 'admin' && user?.role !== 'master_admin' && user?.role !== 'super_admin') {
    return Response.json({ error: 'Admin access required' }, { status: 403 });
  }

  const body = await req.json();
  const speakerFilter = body.speakers || ["Danny Soria", "Rafael Mojica"];
  const batchSize = body.batchSize || 1;
  
  const skipIds = body.skipIds || [];
  const startIndex = body.startIndex || 0;
  const maxCount = body.maxCount || 5;
  const model = body.model || "claude_sonnet_4_6";

  console.log(`Starting bulk regeneration for speakers: ${speakerFilter.join(", ")}`);

  // Fetch all sermons (paginate)
  let allSermons = [];
  const batch1 = await base44.asServiceRole.entities.Sermon.list("-created_date", 500);
  allSermons = batch1;
  if (batch1.length === 500) {
    const batch2 = await base44.asServiceRole.entities.Sermon.list("created_date", 500);
    const ids = new Set(allSermons.map(s => s.id));
    batch2.forEach(s => { if (!ids.has(s.id)) allSermons.push(s); });
  }

  // Filter to target speakers
  const targetSermons = allSermons.filter(s =>
    speakerFilter.some(name => s.speaker?.toLowerCase().includes(name.toLowerCase())) &&
    !skipIds.includes(s.id)
  );

  // Apply pagination
  const paginatedSermons = targetSermons.slice(startIndex, startIndex + maxCount);
  console.log(`Found ${targetSermons.length} total, processing ${paginatedSermons.length} (index ${startIndex} to ${startIndex + maxCount - 1}), model: ${model}`);

  const results = { total: targetSermons.length, processed_count: paginatedSermons.length, startIndex, success: 0, failed: 0, errors: [], processed: [] };

  // Process in batches
  for (let i = 0; i < paginatedSermons.length; i += batchSize) {
    const batch = paginatedSermons.slice(i, i + batchSize);
    console.log(`Processing batch ${Math.floor(i / batchSize) + 1}: sermons ${startIndex + i + 1}-${startIndex + Math.min(i + batchSize, paginatedSermons.length)}`);

    const promises = batch.map(async (sermon) => {
      try {
        const prompt = buildPrompt(sermon);
        const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt,
          model,
          response_json_schema: SUMMARY_JSON_SCHEMA
        });

        const cleaned = (result?.summary_html || "").replace(/^```html\s*/i, "").replace(/```\s*$/i, "").replace(/^\s*html\s*/i, "").trim();
        const takeaways = result?.key_takeaways || [];

        if (cleaned.length < 200) {
          throw new Error(`Summary too short (${cleaned.length} chars)`);
        }

        await base44.asServiceRole.entities.Sermon.update(sermon.id, {
          ai_summary: cleaned,
          key_takeaways: takeaways
        });

        console.log(`✓ Updated: "${sermon.title}" (${cleaned.length} chars, ${takeaways.length} takeaways)`);
        results.success++;
        results.processed.push({ id: sermon.id, title: sermon.title, chars: cleaned.length });
      } catch (err) {
        console.error(`✗ Failed: "${sermon.title}" — ${err.message}`);
        results.failed++;
        results.errors.push({ id: sermon.id, title: sermon.title, error: err.message });
      }
    });

    await Promise.all(promises);

    // Brief pause between batches to avoid rate limits
    if (i + batchSize < paginatedSermons.length) {
      await sleep(2000);
    }
  }

  console.log(`Done! Success: ${results.success}, Failed: ${results.failed}`);
  return Response.json(results);
});