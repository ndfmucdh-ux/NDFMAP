/**
 * Shared prompt builder for AI sermon summary generation.
 * Enforces 8 mandatory sections and 500+ word minimum.
 */

export const REQUIRED_SECTIONS = [
  { id: "versiculo", emoji: "📖", label: "Versículo Clave", match: "Versículo" },
  { id: "tema", emoji: "🎯", label: "Tema Central", match: "Tema Central" },
  { id: "reflexion", emoji: "💭", label: "Reflexión del Mensaje", match: "Reflexión" },
  { id: "puntos", emoji: "🔥", label: "Enseñanzas del Mensaje", match: "Enseñanza" },
  { id: "versiculos", emoji: "📚", label: "Versículos Referenciados", match: "Versículos Referenciados" },
  { id: "aplicacion", emoji: "🙏", label: "Aplicación Práctica", match: "Aplicación" },
  { id: "declaracion", emoji: "✨", label: "Declaración de Fe", match: "Declaración" },
  { id: "oracion", emoji: "🕊️", label: "Oración", match: "Oración" },
];

export function buildSermonPrompt({ title, speaker, series, date, mainTopic, keyVerses, pdfText }) {
  const pdfBlock = pdfText
    ? `\nCONTENIDO COMPLETO DEL PDF (usa TODA esta información para generar un resumen profundo y extenso):\n${pdfText.substring(0, 14000)}`
    : "";

  return `Eres un escritor devocional senior de Nación de Fe Michigan (NDFM). Genera un resumen devocional EXTENSO y PROFUNDO del siguiente sermón.

═══ REQUISITOS OBLIGATORIOS ═══

1. EL RESUMEN DEBE TENER MÍNIMO 500 PALABRAS. Esto es CRÍTICO. Si el contenido es corto, expande con reflexiones espirituales relevantes.
2. DEBE contener EXACTAMENTE estas 8 secciones en HTML, en ESTE ORDEN, con estos emojis exactos en los h3:
   - <h3>📖 Versículo Clave</h3> → Un blockquote con el versículo principal y su referencia completa
   - <h3>🎯 Tema Central</h3> → Un párrafo describiendo el tema principal y su relevancia espiritual
   - <h3>💭 Reflexión del Mensaje</h3> → 3-4 párrafos SEPARADOS (cada uno en su propio <p>, max 2-4 oraciones cada uno). Esta es la sección más importante.
   - <h3>🔥 Enseñanzas del Mensaje</h3> → Lista (ul/li) con 5-7 enseñanzas expandidas (no solo frases — explica cada punto brevemente en 1-2 oraciones)
   - <h3>📚 Versículos Referenciados</h3> → Lista de TODOS los versículos mencionados con sus referencias completas
   - <h3>🙏 Aplicación Práctica</h3> → 2 párrafos SEPARADOS (cada uno en su propio <p>) con aplicaciones concretas para la vida diaria
   - <h3>✨ Declaración de Fe</h3> → Una declaración poderosa en primera persona basada en el mensaje
   - <h3>🕊️ Oración</h3> → Una oración completa, pastoral y profunda basada en el sermón

3. También genera exactamente 7 puntos de acción (key_takeaways) como array de strings separado. Estos deben ser ACCIONES concretas y prácticas, diferentes de las "Enseñanzas del Mensaje".

═══ REGLAS DE LENGUAJE ═══
- SIEMPRE usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO en citas bíblicas textuales.
- SIEMPRE usa "Las Sagradas Escrituras" en lugar de "la Biblia" o "La Palabra de Dios".
- Escribe en español con calidez pastoral, profundidad espiritual y autoridad apostólica.
- NO incluyas la palabra "html", "json", ni backticks (\`\`\`) en la respuesta.
- Cada sección debe ser RICA en contenido pero CONCISA. No generes secciones vacías o de una sola línea.
- IMPORTANTE: Cada párrafo individual debe ser de 2-4 oraciones máximo. No escribas bloques de texto largos. Separa ideas en párrafos cortos (<p>) para facilitar la lectura en dispositivos móviles.
- En la sección "Reflexión del Mensaje", usa 3-4 párrafos SEPARADOS (cada uno en su propio <p>), no un solo bloque de texto.
- En "Aplicación Práctica", cada aplicación debe ser un <p> separado.

═══ DATOS DEL SERMÓN ═══
Título: "${title}"
Predicador: ${speaker || "N/A"}
Serie: ${series || "N/A"}
Fecha: ${date || "N/A"}
Tema principal detectado: ${mainTopic || "N/A"}
Versículos clave detectados: ${keyVerses?.join(", ") || "No especificados"}
${pdfBlock}`;
}

export const SUMMARY_JSON_SCHEMA = {
  type: "object",
  properties: {
    summary_html: {
      type: "string",
      description: "Resumen devocional completo en HTML (mínimo 500 palabras). DEBE contener exactamente 8 secciones con h3: 📖 Versículo Clave, 🎯 Tema Central, 💭 Reflexión del Mensaje (3-4 párrafos cortos separados), 🔥 Enseñanzas del Mensaje (5-7 items en ul/li), 📚 Versículos Referenciados, 🙏 Aplicación Práctica (2 párrafos separados), ✨ Declaración de Fe, 🕊️ Oración. Cada párrafo max 2-4 oraciones."
    },
    key_takeaways: {
      type: "array",
      items: { type: "string" },
      description: "Exactamente 7 puntos de acción prácticos del sermón. Cada uno debe ser una acción concreta y aplicable."
    }
  }
};