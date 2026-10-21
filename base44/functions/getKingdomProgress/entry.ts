import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const KU_BASE = 'https://app.base44.com/api/apps/6a68737c6120398a97e2c805/entities/';
const DONE = /complet|aprob|pass|final|graduad/i;

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const headers = { Authorization: `Bearer ${secrets.get('KINGDOM_UNIVERSITY_API_KEY')}` };
    const get = async (entity, query, limit = 500) => {
      const url = `${KU_BASE}${entity}?limit=${limit}&q=${encodeURIComponent(JSON.stringify(query))}`;
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`Kingdom University ${entity} ${res.status}`);
      return res.json();
    };

    const enrollments = await get('Enrollment', { student_email: user.email.toLowerCase() });
    if (!enrollments.length) return Response.json({ programs: [] });

    const slugs = [...new Set(enrollments.map(e => e.program_slug).filter(Boolean))];
    const [programs, courses] = await Promise.all([
      get('Program', { slug: { $in: slugs } }, 50),
      get('Course', { program_slug: { $in: slugs } }),
    ]);
    const courseByCode = new Map(courses.map(c => [c.code, c]));

    const result = slugs.map(slug => {
      const p = programs.find(x => x.slug === slug) || {};
      const mine = enrollments.filter(e => e.program_slug === slug).map(e => {
        const c = courseByCode.get(e.course_code) || {};
        const done = DONE.test(e.status || '') || (typeof e.grade === 'number' && e.grade >= 70);
        return {
          code: e.course_code, title_es: c.title_es || e.course_code, title_en: c.title_en || c.title_es || e.course_code,
          status: e.status || 'En curso', done, grade: e.grade ?? null, credits: c.credits || 0,
          semester: e.semester ?? c.semester ?? null, year: e.year ?? c.year ?? null,
        };
      }).sort((a, b) => (a.semester || 99) - (b.semester || 99) || a.code.localeCompare(b.code));
      const completed = mine.filter(c => c.done);
      return {
        slug, name_es: p.name_es || slug, name_en: p.name_en || p.name_es || slug,
        level_es: p.level_es || '', level_en: p.level_en || p.level_es || '', sigla: p.sigla || '',
        total: courses.filter(c => c.program_slug === slug).length || mine.length,
        enrolled: mine.length, completed: completed.length, inProgress: mine.length - completed.length,
        creditsEarned: completed.reduce((s, c) => s + c.credits, 0), creditsTotal: p.creditos || 0,
        courses: mine,
      };
    });

    return Response.json({ programs: result });
  } catch (error) {
    console.error('getKingdomProgress failed:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}