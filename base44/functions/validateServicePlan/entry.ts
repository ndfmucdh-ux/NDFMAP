import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const LEADER_ROLES = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'];
  const SUPER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "").split(",").map(e => e.trim().toLowerCase()).filter(Boolean);
  if (!LEADER_ROLES.includes(user.role) && !SUPER_EMAILS.includes((user.email || '').toLowerCase())) {
    return Response.json({ error: 'Forbidden: Leader access required' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const serviceId = body?.serviceId;
  if (!serviceId) return Response.json({ error: 'Missing serviceId' }, { status: 400 });
  const services = await base44.asServiceRole.entities.ServicioSemanal.filter({ id: serviceId });
  if (!services.length) return Response.json({ error: 'Not found' }, { status: 404 });
  const s = services[0];

  // Build a detailed prompt for AI analysis
  const prompt = `Eres un auditor experto de planificación de servicios de iglesia. Analiza el siguiente plan de servicio y detecta:
1. Campos faltantes o incompletos (predicador, escritura, canciones, run of show, notas A/V, producción, floor, anuncios)
2. Incongruencias (ej: canciones sin tono, run of show sin responsable, horarios inconsistentes)
3. Desincronizaciones entre equipos (ej: A/V sin slides pero hay canciones, producción sin notas de iluminación)
4. Tareas faltantes comunes (ej: no hay plan de countdown, no hay slide de bienvenida, no hay notas de media)
5. Sugerencias de mejora

PLAN DE SERVICIO:
Título: ${s.title}
Fecha: ${s.date} | Hora: ${s.time || 'NO DEFINIDA'}
Estado: ${s.status}
Predicador: ${s.preacher_name || 'NO ASIGNADO'}
Email Predicador: ${s.preacher_email || 'NO DEFINIDO'}
Sermón: ${s.sermon_title || 'NO DEFINIDO'}
Serie: ${s.sermon_series || 'N/A'}
Escritura: ${s.main_scripture || 'NO DEFINIDA'}
Escrituras Adicionales: ${s.additional_scriptures?.join(', ') || 'NINGUNA'}
Notas Sermón: ${s.sermon_notes || 'VACÍO'}

Líder Adoración: ${s.worship_leader || 'NO ASIGNADO'}
Canciones: ${s.worship_songs?.length ? s.worship_songs.map(ws => `${ws.title} (Key: ${ws.key || '?'}, BPM: ${ws.bpm || '?'})`).join('; ') : 'NINGUNA'}

Run of Show: ${s.run_of_show?.length ? s.run_of_show.map(r => `${r.time || '?'} - ${r.item} (${r.responsible || 'SIN RESPONSABLE'})`).join('; ') : 'NO DEFINIDO'}

Notas A/V: ${s.av_notes || 'VACÍO'}
Slides: ${s.graphics_slides?.length ? s.graphics_slides.map(sl => `[${sl.type}] ${sl.content}`).join('; ') : 'NINGUNO'}
Notas Producción: ${s.production_notes || 'VACÍO'}
Iluminación: ${s.lighting_cues || 'VACÍO'}
Media: ${s.media_assets?.length ? 'Sí' : 'NINGUNO'}
Floor Notes: ${s.floor_notes || 'VACÍO'}
Anuncios: ${s.announcements?.length ? s.announcements.join('; ') : 'NINGUNO'}
Necesidades Especiales: ${s.special_needs || 'NINGUNA'}

Responde en JSON con la estructura exacta.`;

  const analysis = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: "object",
      properties: {
        overall_score: { type: "number", description: "Score 0-100 del plan" },
        status_label: { type: "string", enum: ["Listo", "Casi Listo", "Necesita Atención", "Incompleto"] },
        missing_fields: { type: "array", items: { type: "object", properties: { field: { type: "string" }, severity: { type: "string", enum: ["critical", "warning", "info"] }, message: { type: "string" } } } },
        inconsistencies: { type: "array", items: { type: "object", properties: { area: { type: "string" }, message: { type: "string" }, severity: { type: "string", enum: ["critical", "warning", "info"] } } } },
        sync_issues: { type: "array", items: { type: "object", properties: { teams: { type: "string" }, message: { type: "string" } } } },
        suggestions: { type: "array", items: { type: "string" } },
        summary: { type: "string" }
      }
    }
  });

  return Response.json(analysis);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});