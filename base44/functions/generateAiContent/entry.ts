import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) return Response.json({ error: 'Forbidden' }, { status: 403 });

  const { contentType, prompt, isSeries, seriesCount } = await req.json();

  if (contentType === 'devocional') {
    const count = isSeries ? Math.min(seriesCount || 7, 30) : 1;
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un escritor de devocionales de la iglesia Nación de Fe Michigan. ${isSeries ? `Genera una SERIE de ${count} devocionales` : 'Genera UN devocional completo'} basado en:

Tema/Título: "${prompt}"

Para CADA devocional genera:
- title: Título inspirador
- subtitulo: Subtítulo breve
- dia: "Día X" (solo si es serie)
- versiculo: Versículo bíblico completo con referencia
- reflexion: Reflexión pastoral profunda en HTML rico (3-5 párrafos con formato, blockquotes para versículos, bold para énfasis). IMPORTANTE: Usa "Padre" en vez de "Dios" y "Las Escrituras del Padre" en vez de "Palabra de Dios".
- aplicacion: Aplicación práctica con Action Points en HTML (lista con checkmarks)
- categoria: Una de [General, Fe, Esperanza, Liderazgo, Matrimonios, Jóvenes, Propósito, Sanidad]
- image_prompt: Prompt en inglés para generar imagen de portada profesional`,
      response_json_schema: {
        type: "object",
        properties: {
          devocionales: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                subtitulo: { type: "string" },
                dia: { type: "string" },
                versiculo: { type: "string" },
                reflexion: { type: "string" },
                aplicacion: { type: "string" },
                categoria: { type: "string" },
                image_prompt: { type: "string" }
              }
            }
          }
        }
      },
      model: "claude_sonnet_4_6"
    });

    const created = [];
    for (const d of (result.devocionales || [])) {
      let imgUrl = "";
      try {
        const img = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt: d.image_prompt + ". Warm spiritual photography, church community, high quality." });
        imgUrl = img.url;
      } catch {}
      const entity = await base44.asServiceRole.entities.Devocional.create({
        title: d.title, subtitulo: d.subtitulo, dia: d.dia || "",
        versiculo: d.versiculo, reflexion: d.reflexion, aplicacion: d.aplicacion,
        categoria: d.categoria || "General", image_url: imgUrl, published: true
      });
      created.push(entity);
    }
    return Response.json({ created, count: created.length });

  } else if (contentType === 'plan_lectura') {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Genera un Plan de Lectura bíblico para la iglesia NDFM basado en:
Tema: "${prompt}"

Genera:
- title, description, category (una de: Oración, Biblia Completa, Libros Bíblicos, Fe, Familia, Liderazgo, Jóvenes, Sanidad, Propósito, Comunidad, Avivamiento, Reino)
- duration_days, difficulty (Principiante/Intermedio/Avanzado)
- content: Contenido detallado del plan día por día en formato texto (Día 1: lectura X, reflexión Y, etc.)
- image_prompt: Prompt para imagen de portada`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" }, description: { type: "string" },
          category: { type: "string" }, duration_days: { type: "number" },
          difficulty: { type: "string" }, content: { type: "string" },
          image_prompt: { type: "string" }
        }
      },
      model: "claude_sonnet_4_6"
    });

    let imgUrl = "";
    try {
      const img = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt: result.image_prompt + ". Bible reading, warm light, spiritual." });
      imgUrl = img.url;
    } catch {}
    const plan = await base44.asServiceRole.entities.PlanLectura.create({
      title: result.title, description: result.description, category: result.category,
      duration_days: result.duration_days, difficulty: result.difficulty,
      content: result.content, image_url: imgUrl, featured: true
    });
    return Response.json({ created: [plan], count: 1 });

  } else if (contentType === 'ruta_aprendizaje') {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Genera una Ruta de Aprendizaje/Discipulado para NDFM basada en:
Tema: "${prompt}"

Genera:
- title, description
- level: Semilla/Raíz/Brote/Árbol/Fruto
- level_order: 0-4
- steps: Array de 5-10 pasos, cada uno con: title, type (sermon/reading/task/devocional/voluntariado), description, points (10-50), bible_verse`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" }, description: { type: "string" },
          level: { type: "string" }, level_order: { type: "number" },
          steps: { type: "array", items: { type: "object", properties: {
            title: { type: "string" }, type: { type: "string" },
            description: { type: "string" }, points: { type: "number" },
            bible_verse: { type: "string" }
          }}}
        }
      },
      model: "claude_sonnet_4_6"
    });

    let imgUrl = "";
    try {
      const img = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt: `Spiritual growth learning path, ${result.title}. Church discipleship, warm golden tones, professional.` });
      imgUrl = img.url;
    } catch {}
    const ruta = await base44.asServiceRole.entities.RutaAprendizaje.create({
      title: result.title, description: result.description, image_url: imgUrl,
      level: result.level, level_order: result.level_order,
      steps: result.steps
    });
    return Response.json({ created: [ruta], count: 1 });

  } else if (contentType === 'clase_discipulado') {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Genera una Clase de Discipulado para NDFM basada en:
Tema: "${prompt}"

Genera:
- title, description, category (Fundamentos/Intermedio/Avanzado/Liderazgo)
- duration_weeks (number), content_html: Contenido completo de la clase en HTML rico con secciones, preguntas de reflexión, versículos
- image_prompt`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" }, description: { type: "string" },
          category: { type: "string" }, duration_weeks: { type: "number" },
          content_html: { type: "string" }, image_prompt: { type: "string" }
        }
      },
      model: "claude_sonnet_4_6"
    });

    let imgUrl = "";
    try {
      const img = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt: result.image_prompt + ". Church classroom, discipleship, warm." });
      imgUrl = img.url;
    } catch {}
    const clase = await base44.asServiceRole.entities.ClaseDiscipulado.create({
      title: result.title, description: result.description,
      category: result.category, duration_weeks: result.duration_weeks,
      content: result.content_html, image_url: imgUrl, published: true
    });
    return Response.json({ created: [clase], count: 1 });
  }

  return Response.json({ error: 'Invalid contentType' }, { status: 400 });
  } catch (error) {
    console.error('generateAiContent error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});