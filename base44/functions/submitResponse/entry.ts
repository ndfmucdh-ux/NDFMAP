import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const KINDS = {
  form: { parent: 'Formulario', child: 'FormularioRespuesta', key: 'formulario_id', active: 'activo' },
  poll: { parent: 'Encuesta', child: 'RespuestaEncuesta', key: 'encuesta_id', active: 'activa' },
};

const cleanValue = (v) => {
  if (typeof v === 'boolean' || typeof v === 'number') return v;
  if (Array.isArray(v)) return v.slice(0, 50).map((x) => String(x).slice(0, 500));
  return String(v ?? '').slice(0, 5000);
};

// Saves a form/poll response as the signed-in member and recounts responses server-side,
// so members never need write access to the form or poll itself.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { kind, id, data, answers } = await req.json();
    const cfg = KINDS[kind];
    if (!cfg || typeof id !== 'string' || !id) return Response.json({ error: 'Invalid request' }, { status: 400 });

    const [parent] = await base44.asServiceRole.entities[cfg.parent].filter({ id });
    if (!parent || parent.status !== cfg.active) return Response.json({ error: 'This is no longer accepting responses' }, { status: 404 });

    const base = { [cfg.key]: id, user_email: user.email, user_name: user.full_name || user.email };
    if (kind === 'poll') {
      if (!Array.isArray(answers) || answers.length === 0 || answers.length > 100) return Response.json({ error: 'Invalid answers' }, { status: 400 });
      const prior = await base44.asServiceRole.entities.RespuestaEncuesta.filter({ encuesta_id: id, user_email: user.email }, '-created_date', 1);
      if (prior.length) return Response.json({ error: 'You already answered this poll' }, { status: 409 });
      await base44.entities.RespuestaEncuesta.create({
        ...base,
        encuesta_title: parent.title,
        answers: answers.map((a) => ({ question_index: Number(a?.question_index) || 0, answer: String(a?.answer ?? '').slice(0, 2000) })),
        date: new Date().toISOString(),
      });
    } else {
      if (!data || typeof data !== 'object' || Array.isArray(data)) return Response.json({ error: 'Invalid data' }, { status: 400 });
      const allowed = new Set((parent.fields || []).map((f) => f.label));
      const clean = {};
      for (const [k, v] of Object.entries(data)) if (allowed.has(k)) clean[k] = cleanValue(v);
      await base44.entities.FormularioRespuesta.create({ ...base, formulario_title: parent.title, data: clean, status: 'recibida' });
    }

    const total = await base44.asServiceRole.entities[cfg.child].count({ [cfg.key]: id });
    await base44.asServiceRole.entities[cfg.parent].update(id, { responses_count: total });
    return Response.json({ ok: true, responses_count: total });
  } catch (error) {
    console.error('submitResponse failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}