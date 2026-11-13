import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const ADMIN_ROLES = ['admin', 'master_admin', 'super_admin', 'pastor'];

async function gget(token, url) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
  const json = await res.json();
  if (!res.ok) { const e = new Error(json?.error?.message || 'Error de Google Forms'); e.status = 502; throw e; }
  return json;
}

const weekKey = (iso) => {
  const d = new Date(iso);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return d.toISOString().slice(0, 10);
};

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const supers = (secrets.get('SUPER_ADMIN_EMAILS') || '').split(',').map((s) => s.trim().toLowerCase());
    if (!ADMIN_ROLES.includes(user.role) && !supers.includes(String(user.email).toLowerCase())) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { action, formId } = await req.json().catch(() => ({}));
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googleforms');

    if (action === 'list') {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.form' and trashed=false");
      const data = await gget(accessToken, `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime%20desc&pageSize=50`);
      return Response.json({ forms: data.files || [] });
    }

    if (action !== 'summary' || typeof formId !== 'string' || !/^[\w-]{10,}$/.test(formId)) {
      return Response.json({ error: 'Solicitud inválida' }, { status: 400 });
    }

    const form = await gget(accessToken, `https://forms.googleapis.com/v1/forms/${formId}`);
    const responses = [];
    let pageToken = '';
    for (let i = 0; i < 5; i++) {
      const page = await gget(accessToken, `https://forms.googleapis.com/v1/forms/${formId}/responses?pageSize=1000${pageToken ? `&pageToken=${pageToken}` : ''}`);
      responses.push(...(page.responses || []));
      if (!page.nextPageToken) break;
      pageToken = page.nextPageToken;
    }
    responses.sort((a, b) => (b.lastSubmittedTime || '').localeCompare(a.lastSubmittedTime || ''));

    const questions = (form.items || []).filter((it) => it.questionItem?.question?.questionId).map((it) => {
      const q = it.questionItem.question;
      const answers = responses.flatMap((r) => (r.answers?.[q.questionId]?.textAnswers?.answers || []).map((a) => a.value));
      if (q.choiceQuestion) {
        const counts = Object.fromEntries((q.choiceQuestion.options || []).filter((o) => o.value).map((o) => [o.value, 0]));
        answers.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
        return { id: q.questionId, title: it.title, kind: 'choice', counts: Object.entries(counts).map(([label, count]) => ({ label, count })) };
      }
      if (q.scaleQuestion) {
        const nums = answers.map(Number).filter(Number.isFinite);
        return { id: q.questionId, title: it.title, kind: 'scale', average: nums.length ? Math.round((nums.reduce((s, n) => s + n, 0) / nums.length) * 10) / 10 : null, count: nums.length };
      }
      return { id: q.questionId, title: it.title, kind: 'text', recent: answers.slice(0, 5), count: answers.length };
    });

    const weeks = {};
    responses.forEach((r) => { if (r.lastSubmittedTime) { const k = weekKey(r.lastSubmittedTime); weeks[k] = (weeks[k] || 0) + 1; } });
    const trend = Object.entries(weeks).sort(([a], [b]) => a.localeCompare(b)).slice(-12).map(([week, count]) => ({ week, count }));

    return Response.json({
      title: form.info?.title || form.info?.documentTitle,
      responderUri: form.responderUri,
      editUrl: `https://docs.google.com/forms/d/${formId}/edit`,
      total: responses.length,
      lastResponse: responses[0]?.lastSubmittedTime || null,
      trend,
      questions,
    });
  } catch (error) {
    console.error('googleFormsData error', error);
    return Response.json({ error: error.message }, { status: error.status || 500 });
  }
}