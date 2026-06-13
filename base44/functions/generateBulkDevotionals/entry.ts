import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { category, count = 3 } = await req.json();
    
    const categoryMap = {
      "Faith and Trust": "Fe y Confianza",
      "Prayer and Communication with God": "Oración y Comunicación con el Padre",
      "Love and Relationships": "Amor y Relaciones",
      "Forgiveness and Reconciliation": "Perdón y Reconciliación",
      "Courage and Strength in Trials": "Valentía y Fuerza en las Pruebas",
      "Gratitude and Thankfulness": "Gratitud y Acción de Gracias",
      "Obedience and Submission to God": "Obediencia y Sumisión al Padre",
      "Wisdom and Decision-Making": "Sabiduría y Toma de Decisiones",
      "Peace in the Midst of Chaos": "Paz en Medio del Caos",
      "Hope and Future Assurance": "Esperanza y Seguridad Futura",
      "Humility and Servant Leadership": "Humildad y Liderazgo de Servicio",
      "Spiritual Growth and Maturity": "Crecimiento y Madurez Espiritual",
      "Overcoming Fear and Anxiety": "Venciendo el Temor y la Ansiedad",
      "Joy in All Circumstances": "Gozo en Toda Circunstancia",
      "Integrity and Character": "Integridad y Carácter",
      "Worship and Praise": "Adoración y Alabanza",
      "Stewardship and Generosity": "Mayordomía y Generosidad",
      "Perseverance and Endurance": "Perseverancia y Resistencia",
      "Identity in Christ": "Identidad en Cristo",
      "Evangelism and Sharing the Gospel": "Evangelismo y Compartir el Evangelio",
      "Supernatural Life in Christ": "Vida Sobrenatural en Cristo",
      "Miracles, Healing, Salvation": "Milagros, Sanidad y Salvación",
      "A calling to work in the Kingdom of God": "Un Llamado a Trabajar en el Reino del Padre"
    };

    const spanishCategory = categoryMap[category] || category;

    const prompt = `Eres un pastor y teólogo experto. Genera ${count} devocionales COMPLETOS en español para la categoría "${spanishCategory}".

REGLAS ABSOLUTAS:
1. SIEMPRE usa "el Padre" o "nuestro Padre" en lugar de "Dios". NUNCA escribas "Dios".
2. Escribe desde una perspectiva de VICTORIA — la obra completa de la Cruz. NUNCA desde mentalidad de víctima.
3. Cada devocional debe tener estructura rica con versículos reales, aplicación práctica y oración.
4. El tono debe ser pastoral, cálido, empoderador y fundamentado bíblicamente.
5. Cada reflexión debe ser en HTML limpio con <h3>, <p>, <blockquote>, <ul>, <strong>.

Genera exactamente ${count} devocionales diferentes con variedad temática dentro de la categoría.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      model: "gpt_5_mini",
      response_json_schema: {
        type: "object",
        properties: {
          devotionals: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                subtitulo: { type: "string" },
                versiculo: { type: "string" },
                reflexion: { type: "string", description: "HTML formatted rich content" },
                aplicacion: { type: "string", description: "HTML formatted practical application" }
              },
              required: ["title", "versiculo", "reflexion"]
            }
          }
        },
        required: ["devotionals"]
      }
    });

    const devotionals = result?.devotionals || result?.response?.devotionals;
    if (!devotionals?.length) {
      return Response.json({ error: "No devotionals generated", result }, { status: 500 });
    }

    // Map Spanish category names
    const catMapping = {
      "Fe y Confianza": "Fe",
      "Oración y Comunicación con el Padre": "General",
      "Amor y Relaciones": "General",
      "Perdón y Reconciliación": "Sanidad",
      "Valentía y Fuerza en las Pruebas": "Fe",
      "Gratitud y Acción de Gracias": "General",
      "Obediencia y Sumisión al Padre": "Liderazgo",
      "Sabiduría y Toma de Decisiones": "Liderazgo",
      "Paz en Medio del Caos": "Esperanza",
      "Esperanza y Seguridad Futura": "Esperanza",
      "Humildad y Liderazgo de Servicio": "Liderazgo",
      "Crecimiento y Madurez Espiritual": "Propósito",
      "Venciendo el Temor y la Ansiedad": "Fe",
      "Gozo en Toda Circunstancia": "General",
      "Integridad y Carácter": "Liderazgo",
      "Adoración y Alabanza": "General",
      "Mayordomía y Generosidad": "General",
      "Perseverancia y Resistencia": "Fe",
      "Identidad en Cristo": "Propósito",
      "Evangelismo y Compartir el Evangelio": "General",
      "Vida Sobrenatural en Cristo": "Fe",
      "Milagros, Sanidad y Salvación": "Sanidad",
      "Un Llamado a Trabajar en el Reino del Padre": "Propósito"
    };

    const dbCategory = catMapping[spanishCategory] || "General";
    
    const created = [];
    for (const dev of devotionals) {
      const record = await base44.asServiceRole.entities.Devocional.create({
        title: dev.title,
        subtitulo: dev.subtitulo || spanishCategory,
        versiculo: dev.versiculo || "",
        reflexion: dev.reflexion,
        aplicacion: dev.aplicacion || "",
        categoria: dbCategory,
        published: true,
        image_url: ""
      });
      created.push(record.id);
    }

    return Response.json({ 
      success: true, 
      count: created.length, 
      category: spanishCategory,
      ids: created 
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});