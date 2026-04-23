import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const PROMPT_TEMPLATE = (title, speaker, series, date, category) => `Eres un escritor devocional senior de Nación de Fe Michigan (NDFM). Genera un resumen devocional EXTENSO y PROFUNDO del siguiente sermón.

═══ REQUISITOS OBLIGATORIOS ═══

1. EL RESUMEN DEBE TENER MÍNIMO 500 PALABRAS. Esto es CRÍTICO.
2. DEBE contener EXACTAMENTE estas 8 secciones en HTML, en ESTE ORDEN:
   - <h3>📖 Versículo Clave</h3> → Un blockquote con el versículo principal
   - <h3>🎯 Tema Central</h3> → Un párrafo describiendo el tema principal
   - <h3>💭 Reflexión del Mensaje</h3> → MÍNIMO 3 párrafos extensos. Esta es la sección MÁS LARGA.
   - <h3>🔥 Puntos Clave</h3> → Lista (ul/li) con 5-7 puntos expandidos
   - <h3>📚 Versículos Referenciados</h3> → Lista de versículos con referencias completas
   - <h3>🙏 Aplicación Práctica</h3> → 2 párrafos con aplicaciones concretas
   - <h3>✨ Declaración de Fe</h3> → Declaración en primera persona
   - <h3>🕊️ Oración</h3> → Oración pastoral completa

3. También genera exactamente 7 puntos clave (key_takeaways) como array de strings.

═══ REGLAS DE LENGUAJE ═══
- Usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO en citas bíblicas textuales.
- Usa "Las Sagradas Escrituras" en lugar de "la Biblia".
- Escribe en español con calidez pastoral.
- NO incluyas backticks ni la palabra "html" o "json".

═══ DATOS DEL SERMÓN ═══
Título: "${title}"
Predicador: ${speaker || "N/A"}
Serie: ${series || "N/A"}
Fecha: ${date || "N/A"}
Categoría: ${category || "N/A"}`;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || (user.role !== 'admin' && !['pastords@me.com','endofchaos77@gmail.com'].includes(user.email))) {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    const { sermonId } = await req.json();
    if (!sermonId) return Response.json({ error: 'sermonId required' }, { status: 400 });

    // Fetch the sermon
    const sermons = await base44.asServiceRole.entities.Sermon.filter({ id: sermonId });
    if (!sermons.length) return Response.json({ error: 'Sermon not found' }, { status: 404 });
    const sermon = sermons[0];

    const prompt = PROMPT_TEMPLATE(sermon.title, sermon.speaker, sermon.series, sermon.date, sermon.category);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: prompt + "\n\nIMPORTANTE: Responde SOLO con el JSON solicitado. El summary_html debe ser HTML puro sin backticks.",
      model: "gemini_3_1_pro",
      response_json_schema: {
        type: "object",
        properties: {
          summary_html: {
            type: "string",
            description: "Resumen devocional completo en HTML (min 500 palabras) con exactamente 8 secciones h3: 📖 Versículo Clave, 🎯 Tema Central, 💭 Reflexión del Mensaje, 🔥 Puntos Clave, 📚 Versículos Referenciados, 🙏 Aplicación Práctica, ✨ Declaración de Fe, 🕊️ Oración"
          },
          key_takeaways: {
            type: "array",
            items: { type: "string" },
            description: "Exactamente 7 puntos clave del sermón como strings."
          }
        }
      }
    });

    const summaryHtml = (result?.summary_html || "").replace(/^```html\s*/i, "").replace(/```\s*$/i, "").replace(/^\s*html\s*/i, "").trim();
    const takeaways = result?.key_takeaways || [];

    if (!summaryHtml || summaryHtml.length < 200) {
      return Response.json({ error: 'Generated summary too short', chars: summaryHtml.length }, { status: 500 });
    }

    await base44.asServiceRole.entities.Sermon.update(sermonId, {
      ai_summary: summaryHtml,
      key_takeaways: takeaways
    });

    return Response.json({
      success: true,
      title: sermon.title,
      chars: summaryHtml.length,
      takeaways: takeaways.length
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});