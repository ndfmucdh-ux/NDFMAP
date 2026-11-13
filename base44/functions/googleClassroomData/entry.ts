import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireStaff } from '../../shared/adminAccess.ts';

const API = 'https://classroom.googleapis.com/v1';

async function gget(token, path) {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
  const json = await res.json();
  if (!res.ok) { const e = new Error(json?.error?.message || 'Error de Google Classroom'); e.status = 502; throw e; }
  return json;
}

const dueText = (w) => (w.dueDate ? `${w.dueDate.year}-${String(w.dueDate.month).padStart(2, '0')}-${String(w.dueDate.day).padStart(2, '0')}` : null);

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { error } = await requireStaff(base44);
    if (error) return error;

    const { action, courseId } = await req.json().catch(() => ({}));
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('google_classroom');

    if (action === 'list') {
      const data = await gget(accessToken, '/courses?pageSize=100');
      const courses = (data.courses || []).filter((c) => c.courseState !== 'DELETED').map((c) => ({
        id: c.id, name: c.name, section: c.section || '', state: c.courseState, link: c.alternateLink, enrollmentCode: c.enrollmentCode || '',
      }));
      return Response.json({ courses });
    }

    if (action !== 'detail' || typeof courseId !== 'string' || !/^\d+$/.test(courseId)) {
      return Response.json({ error: 'Solicitud inválida' }, { status: 400 });
    }

    const [students, teachers, work, announcements] = await Promise.all([
      gget(accessToken, `/courses/${courseId}/students?pageSize=500`),
      gget(accessToken, `/courses/${courseId}/teachers?pageSize=50`),
      gget(accessToken, `/courses/${courseId}/courseWork?pageSize=10&orderBy=updateTime%20desc`),
      gget(accessToken, `/courses/${courseId}/announcements?pageSize=5`),
    ]);

    return Response.json({
      students: (students.students || []).map((s) => ({ id: s.userId, name: s.profile?.name?.fullName || '', email: s.profile?.emailAddress || '' })),
      teachers: (teachers.teachers || []).map((t) => t.profile?.name?.fullName || ''),
      coursework: (work.courseWork || []).map((w) => ({ id: w.id, title: w.title, type: w.workType, due: dueText(w), link: w.alternateLink, points: w.maxPoints ?? null })),
      announcements: (announcements.announcements || []).map((a) => ({ id: a.id, text: a.text || '', date: a.updateTime, link: a.alternateLink })),
    });
  } catch (error) {
    console.error('googleClassroomData error', error);
    return Response.json({ error: error.message }, { status: error.status || 500 });
  }
}