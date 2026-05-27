import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const EIGHT_SECTIONS = [
  { h3: "📖 Versículo Clave", rule: "Un blockquote con el versículo principal y su referencia bíblica completa." },
  { h3: "🎯 Tema Central", rule: "Un párrafo describiendo el tema principal y su relevancia espiritual." },
  { h3: "💭 Reflexión del Mensaje", rule: "3-4 párrafos SEPARADOS (cada uno en su propio <p>, max 2-4 oraciones). Esta es la sección MÁS LARGA." },
  { h3: "🔥 Enseñanzas del Mensaje", rule: "Lista (ul/li) con 5-7 enseñanzas expandidas (1-2 oraciones cada una)." },
  { h3: "📚 Versículos Referenciados", rule: "Lista de TODOS los versículos mencionados con sus referencias completas." },
  { h3: "🙏 Aplicación Práctica", rule: "2 párrafos SEPARADOS con aplicaciones concretas para la vida diaria." },
  { h3: "✨ Declaración de Fe", rule: "Una declaración poderosa en primera persona basada en el mensaje." },
  { h3: "🕊️ Oración", rule: "Una oración completa, pastoral y profunda basada en el sermón." },
];

const SECTION_LIST = EIGHT_SECTIONS.map((s, i) => `   ${i + 1}. <h3>${s.h3}</h3> → ${s.rule}`).join("\n");

const PROMPT_TEMPLATE = (title, speaker, series, date, category, pdfText) => {
  const pdfBlock = pdfText
    ? `\n\nCONTENIDO DEL DOCUMENTO (usa TODA esta información):\n${pdfText.substring(0, 14000)}`
    : "";

  return `Eres un escritor devocional senior de Nación de Fe Michigan (NDFM).
Genera un resumen devocional EXTENSO y PROFUNDO del siguiente sermón.

╔══════════════════════════════════════════════╗
║  REGLA #1: DEBES GENERAR EXACTAMENTE 8      ║
║  SECCIONES <h3>. NI MÁS NI MENOS.           ║
║  SI GENERAS MENOS DE 8, ES UN ERROR GRAVE.   ║
╚══════════════════════════════════════════════╝

Las 8 secciones OBLIGATORIAS, en ESTE ORDEN EXACTO:
${SECTION_LIST}

VALIDACIÓN: Tu HTML DEBE contener exactamente estas 8 etiquetas h3, una tras otra:
<h3>📖 Versículo Clave</h3>
<h3>🎯 Tema Central</h3>
<h3>💭 Reflexión del Mensaje</h3>
<h3>🔥 Enseñanzas del Mensaje</h3>
<h3>📚 Versículos Referenciados</h3>
<h3>🙏 Aplicación Práctica</h3>
<h3>✨ Declaración de Fe</h3>
<h3>🕊️ Oración</h3>

MÍNIMO 500 PALABRAS en total. La sección "Reflexión del Mensaje" debe ser la más extensa (3-4 párrafos).

También genera exactamente 7 key_takeaways (acciones prácticas concretas, diferentes de las Enseñanzas).

═══ REGLAS DE LENGUAJE ═══
- Usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO en citas bíblicas textuales.
- Usa "Las Sagradas Escrituras" en lugar de "la Biblia".
- Escribe en español con calidez pastoral y profundidad espiritual.
- NO incluyas backticks, la palabra "html" ni "json" en la respuesta.
- Cada párrafo: 2-4 oraciones máximo. Separa ideas en <p> individuales.

═══ DATOS DEL SERMÓN ═══
Título: "${title}"
Predicador: ${speaker || "N/A"}
Serie: ${series || "N/A"}
Fecha: ${date || "N/A"}
Categoría: ${category || "N/A"}${pdfBlock}

RECUERDA: 8 secciones h3. Verifica antes de responder.`;
};

// Check that all 8 required h3 sections are present
function validateSections(html) {
  const missing = [];
  for (const s of EIGHT_SECTIONS) {
    // Check for the emoji or key word from each section
    const keyword = s.h3.replace(/[📖🎯💭🔥📚🙏✨🕊️]/g, "").trim();
    if (!html.includes(keyword)) {
      missing.push(s.h3);
    }
  }
  return missing;
}

const SUPER_ADMIN_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
  .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    const email = (user?.email || "").toLowerCase();
    const isAdmin = user && ['admin', 'master_admin', 'super_admin'].includes(user.role);
    if (!user || (!isAdmin && !SUPER_ADMIN_EMAILS.includes(email))) {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    const { sermonId } = await req.json();
    if (!sermonId) return Response.json({ error: 'sermonId required' }, { status: 400 });

    const sermons = await base44.asServiceRole.entities.Sermon.filter({ id: sermonId });
    if (!sermons.length) return Response.json({ error: 'Sermon not found' }, { status: 404 });
    const sermon = sermons[0];

    // Try to extract PDF text if available
    let pdfText = null;
    if (sermon.pdf_url) {
      try {
        const extracted = await base44.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
          file_url: sermon.pdf_url,
          json_schema: { type: "object", properties: { text: { type: "string", description: "Full text content" } } }
        });
        if (extracted?.output?.text) pdfText = extracted.output.text;
      } catch (e) {
        console.log("PDF extraction skipped:", e.message);
      }
    }

    const prompt = PROMPT_TEMPLATE(sermon.title, sermon.speaker, sermon.series, sermon.date, sermon.category, pdfText);

    // Attempt up to 2 tries
    let summaryHtml = "";
    let takeaways = [];
    let lastMissing = [];

    for (let attempt = 0; attempt < 2; attempt++) {
      const retryHint = attempt > 0
        ? `\n\n⚠️ INTENTO ANTERIOR FALLÓ porque faltaban estas secciones: ${lastMissing.join(", ")}. DEBES incluir LAS 8 secciones esta vez.`
        : "";

      const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: prompt + retryHint,
        model: "gemini_3_1_pro",
        response_json_schema: {
          type: "object",
          properties: {
            summary_html: {
              type: "string",
              description: "HTML con EXACTAMENTE 8 secciones h3: 📖 Versículo Clave, 🎯 Tema Central, 💭 Reflexión del Mensaje, 🔥 Enseñanzas del Mensaje, 📚 Versículos Referenciados, 🙏 Aplicación Práctica, ✨ Declaración de Fe, 🕊️ Oración. Min 500 palabras."
            },
            key_takeaways: {
              type: "array",
              items: { type: "string" },
              description: "Exactamente 7 puntos de acción prácticos."
            }
          }
        }
      });

      summaryHtml = (result?.summary_html || "").replace(/^```html\s*/i, "").replace(/```\s*$/i, "").replace(/^\s*html\s*/i, "").trim();
      takeaways = result?.key_takeaways || [];

      const missing = validateSections(summaryHtml);
      if (missing.length === 0 && summaryHtml.length >= 200) {
        break; // All 8 sections present
      }
      lastMissing = missing;
      console.log(`Attempt ${attempt + 1}: missing sections: ${missing.join(", ")} (${summaryHtml.length} chars)`);
    }

    if (!summaryHtml || summaryHtml.length < 200) {
      return Response.json({ error: 'Generated summary too short', chars: summaryHtml.length }, { status: 500 });
    }

    // Count actual h3 sections found
    const h3Count = (summaryHtml.match(/<h3>/gi) || []).length;

    await base44.asServiceRole.entities.Sermon.update(sermonId, {
      ai_summary: summaryHtml,
      key_takeaways: takeaways
    });

    return Response.json({
      success: true,
      title: sermon.title,
      chars: summaryHtml.length,
      takeaways: takeaways.length,
      sections: h3Count
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});