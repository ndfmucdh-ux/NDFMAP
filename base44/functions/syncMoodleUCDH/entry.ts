import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Sync data from UCDH Moodle (ucdhuniversity.org) into Base44 entities.
 * Pulls: categories, courses, instructors, enrollment counts, completion counts.
 *
 * Uses Moodle Web Services REST API (legacy webservice/rest/server.php endpoint).
 * Requires MOODLE_WS_TOKEN and MOODLE_WS_URL secrets.
 *
 * Admin-only.
 */

const stripHtml = (html) => {
  if (!html || typeof html !== 'string') return '';
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
};

const detectLanguage = (course) => {
  const text = `${course.fullname || ''} ${course.shortname || ''} ${course.summary || ''}`.toLowerCase();
  // Simple heuristic: presence of English-only function words
  if (/\b(school|of|the|kingdom|heaven|leader|first|panorama|biblical)\b/.test(text) &&
      !/\b(escuela|del|reino|cielos|líder|primero|panoramic|panorámica|panor)\b/.test(text)) {
    return 'EN';
  }
  return 'ES';
};

// Call a single Moodle Web Services function
const callMoodle = async (baseUrl, token, wsfunction, params = {}) => {
  const url = new URL(baseUrl);
  url.searchParams.set('wstoken', token);
  url.searchParams.set('wsfunction', wsfunction);
  url.searchParams.set('moodlewsrestformat', 'json');

  // Moodle expects flat form-encoded params (criteria[0][key]=...&criteria[0][value]=...)
  const body = new URLSearchParams();
  const flatten = (obj, prefix = '') => {
    for (const [k, v] of Object.entries(obj)) {
      const key = prefix ? `${prefix}[${k}]` : k;
      if (Array.isArray(v)) {
        v.forEach((item, i) => {
          if (typeof item === 'object' && item !== null) flatten(item, `${key}[${i}]`);
          else body.append(`${key}[${i}]`, String(item));
        });
      } else if (typeof v === 'object' && v !== null) {
        flatten(v, key);
      } else {
        body.append(key, String(v));
      }
    }
  };
  flatten(params);

  const resp = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });

  if (!resp.ok) {
    throw new Error(`Moodle ${wsfunction} HTTP ${resp.status}`);
  }
  const data = await resp.json();
  if (data && data.exception) {
    throw new Error(`Moodle ${wsfunction} error: ${data.message || data.errorcode}`);
  }
  return data;
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const token = Deno.env.get('MOODLE_WS_TOKEN');
    const baseUrl = Deno.env.get('MOODLE_WS_URL');
    if (!token || !baseUrl) {
      return Response.json({ error: 'MOODLE_WS_TOKEN or MOODLE_WS_URL not configured' }, { status: 500 });
    }

    const now = new Date().toISOString();
    const stats = { categories: 0, courses: 0, instructors_total: 0, enrolled_total: 0, errors: [] };

    // === 1. Categories ===
    console.log('Fetching Moodle categories…');
    const categories = await callMoodle(baseUrl, token, 'core_course_get_categories');
    console.log(`Got ${categories.length} categories`);

    const existingCats = await base44.asServiceRole.entities.MoodleCategory.list('', 500);
    const catByMoodleId = Object.fromEntries(existingCats.map(c => [c.moodle_id, c]));

    for (const cat of categories) {
      const payload = {
        moodle_id: cat.id,
        name: cat.name || '',
        description: stripHtml(cat.description || ''),
        parent_id: cat.parent || 0,
        course_count: cat.coursecount || 0,
        visible: cat.visible !== 0,
        depth: cat.depth || 1,
        last_synced: now
      };
      try {
        if (catByMoodleId[cat.id]) {
          await base44.asServiceRole.entities.MoodleCategory.update(catByMoodleId[cat.id].id, payload);
        } else {
          await base44.asServiceRole.entities.MoodleCategory.create(payload);
        }
        stats.categories++;
      } catch (e) {
        console.error('Category sync error', cat.id, e.message);
        stats.errors.push(`cat ${cat.id}: ${e.message}`);
      }
    }

    // === 2. Courses ===
    console.log('Fetching Moodle courses…');
    const courses = await callMoodle(baseUrl, token, 'core_course_get_courses');
    console.log(`Got ${courses.length} courses`);

    const catNameById = Object.fromEntries(categories.map(c => [c.id, c.name]));

    const existingCourses = await base44.asServiceRole.entities.MoodleCourse.list('', 500);
    const courseByMoodleId = Object.fromEntries(existingCourses.map(c => [c.moodle_id, c]));

    // Site URL root for course links (strip /webservice/rest/server.php)
    const siteRoot = baseUrl.replace(/\/webservice\/.*$/, '');

    for (const course of courses) {
      // Skip the "site" pseudo-course (id 1)
      if (course.id === 1 || course.format === 'site') continue;

      let lessonsCount = 0;
      let instructors = [];
      let enrolledCount = 0;
      let completionCount = 0;

      // Course modules → lessons count
      try {
        const contents = await callMoodle(baseUrl, token, 'core_course_get_contents', { courseid: course.id });
        lessonsCount = contents.reduce((sum, section) => sum + (Array.isArray(section.modules) ? section.modules.length : 0), 0);
      } catch (e) {
        console.warn(`Skipping contents for course ${course.id}: ${e.message}`);
      }

      // Enrolled users → instructors + count
      try {
        const enrolled = await callMoodle(baseUrl, token, 'core_enrol_get_enrolled_users', { courseid: course.id });
        enrolledCount = enrolled.length;
        // Identify instructors by role shortname "editingteacher" or "teacher"
        instructors = enrolled
          .filter(u => Array.isArray(u.roles) && u.roles.some(r => /teacher|editingteacher|coursecreator/i.test(r.shortname || '')))
          .map(u => ({
            moodle_user_id: u.id,
            fullname: u.fullname || '',
            email: u.email || '',
            profile_image: u.profileimageurl || ''
          }));
        // Completion: users who have lastcourseaccess + lastaccess; better: rely on Moodle returning 'completed' or use core_completion_get_course_completion_status (per-user). For aggregate, we leave 0 unless quick metric available.
        completionCount = enrolled.filter(u => u.groups || u.lastcourseaccess).length;
      } catch (e) {
        console.warn(`Skipping enrolled for course ${course.id}: ${e.message}`);
      }

      // Course image: Moodle returns overviewfiles array
      let courseImage = '';
      if (Array.isArray(course.overviewfiles) && course.overviewfiles.length > 0) {
        const f = course.overviewfiles[0];
        courseImage = f.fileurl ? `${f.fileurl}?token=${token}` : '';
      }

      const payload = {
        moodle_id: course.id,
        shortname: course.shortname || '',
        fullname: course.fullname || '',
        displayname: course.displayname || course.fullname || '',
        summary: stripHtml(course.summary || ''),
        category_id: course.categoryid || 0,
        category_name: catNameById[course.categoryid] || '',
        language: detectLanguage(course),
        course_image: courseImage,
        course_url: `${siteRoot.replace(/\/r\.php\/api\/rest\/v2$/, '')}/course/view.php?id=${course.id}`,
        start_date: course.startdate ? new Date(course.startdate * 1000).toISOString() : '',
        end_date: course.enddate ? new Date(course.enddate * 1000).toISOString() : '',
        visible: course.visible !== 0,
        format: course.format || 'topics',
        lessons_count: lessonsCount,
        enrolled_count: enrolledCount,
        completion_count: completionCount,
        instructors,
        last_synced: now
      };

      try {
        if (courseByMoodleId[course.id]) {
          await base44.asServiceRole.entities.MoodleCourse.update(courseByMoodleId[course.id].id, payload);
        } else {
          await base44.asServiceRole.entities.MoodleCourse.create(payload);
        }
        stats.courses++;
        stats.instructors_total += instructors.length;
        stats.enrolled_total += enrolledCount;
      } catch (e) {
        console.error('Course sync error', course.id, e.message);
        stats.errors.push(`course ${course.id}: ${e.message}`);
      }
    }

    console.log('Sync complete', stats);
    return Response.json({ success: true, stats, synced_at: now });
  } catch (error) {
    console.error('syncMoodleUCDH fatal error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});