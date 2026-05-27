import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const API_KEY = Deno.env.get("BREEZE_API_KEY");
const RAW_SUBDOMAIN = Deno.env.get("BREEZE_SUBDOMAIN") || "";
// Extract just the subdomain even if user pasted a full URL
const SUBDOMAIN = RAW_SUBDOMAIN.replace(/^https?:\/\//, '').replace(/\.breezechms\.com.*$/, '').replace(/\/$/, '');
const BASE = `https://${SUBDOMAIN}.breezechms.com/api`;
console.log(`[Breeze] Using subdomain: ${SUBDOMAIN}`);

async function breezeRequest(path, params = {}) {
  const url = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    }
  }
  console.log(`[Breeze] GET ${url.toString()}`);
  const res = await fetch(url.toString(), {
    headers: {
      'Content-Type': 'application/json',
      'Api-Key': API_KEY,
    },
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`[Breeze] Error ${res.status}: ${text}`);
    throw new Error(`Breeze API error ${res.status}: ${text}`);
  }
  try { return JSON.parse(text); } catch { return text; }
}

// ═══ Route handlers ═══
const HANDLERS = {
  // ── People ──
  'people.list': (p) => breezeRequest('/people', { details: p.details, filter_json: p.filter_json, limit: p.limit, offset: p.offset }),
  'people.show': (p) => breezeRequest(`/people/${p.person_id}`, { details: p.details }),
  'people.add': (p) => breezeRequest('/people/add', { first: p.first, last: p.last, fields_json: p.fields_json }),
  'people.update': (p) => breezeRequest('/people/update', { person_id: p.person_id, fields_json: p.fields_json }),
  'people.delete': (p) => breezeRequest('/people/delete', { person_id: p.person_id }),

  // ── Profile Fields ──
  'profile.list': () => breezeRequest('/profile'),

  // ── Tags ──
  'tags.list': (p) => breezeRequest('/tags/list_tags', { folder_id: p.folder_id }),
  'tags.add': (p) => breezeRequest('/tags/add_tag', { name: p.name, folder_id: p.folder_id }),
  'tags.delete': (p) => breezeRequest('/tags/delete_tag', { tag_id: p.tag_id }),
  'tags.assign': (p) => breezeRequest('/tags/assign', { person_id: p.person_id, tag_id: p.tag_id }),
  'tags.unassign': (p) => breezeRequest('/tags/unassign', { person_id: p.person_id, tag_id: p.tag_id }),
  'tags.listFolders': () => breezeRequest('/tags/list_folders'),
  'tags.addFolder': (p) => breezeRequest('/tags/add_tag_folder', { name: p.name, parent_id: p.parent_id }),
  'tags.deleteFolder': (p) => breezeRequest('/tags/delete_tag_folder', { folder_id: p.folder_id }),

  // ── Events ──
  'events.list': (p) => breezeRequest('/events', { start: p.start, end: p.end, category_id: p.category_id, eligible: p.eligible, details: p.details, limit: p.limit }),
  'events.show': (p) => breezeRequest('/events/list_event', { instance_id: p.instance_id, schedule: p.schedule, schedule_direction: p.schedule_direction, schedule_limit: p.schedule_limit, eligible: p.eligible, details: p.details }),
  'events.add': (p) => breezeRequest('/events/add', { name: p.name, starts_on: p.starts_on, ends_on: p.ends_on, all_day: p.all_day, description: p.description, category_id: p.category_id, event_id: p.event_id }),
  'events.delete': (p) => breezeRequest('/events/delete', { instance_id: p.instance_id }),
  'events.calendars': () => breezeRequest('/events/calendars/list'),
  'events.locations': () => breezeRequest('/events/locations'),

  // ── Attendance ──
  'attendance.add': (p) => breezeRequest('/events/attendance/add', { person_id: p.person_id, instance_id: p.instance_id, direction: p.direction }),
  'attendance.delete': (p) => breezeRequest('/events/attendance/delete', { person_id: p.person_id, instance_id: p.instance_id }),
  'attendance.list': (p) => breezeRequest('/events/attendance/list', { instance_id: p.instance_id, details: p.details, type: p.type }),
  'attendance.eligible': (p) => breezeRequest('/events/attendance/eligible', { instance_id: p.instance_id }),

  // ── Volunteers ──
  'volunteers.list': (p) => breezeRequest('/volunteers/list', { instance_id: p.instance_id }),
  'volunteers.add': (p) => breezeRequest('/volunteers/add', { instance_id: p.instance_id, person_id: p.person_id }),
  'volunteers.remove': (p) => breezeRequest('/volunteers/remove', { instance_id: p.instance_id, person_id: p.person_id }),
  'volunteers.update': (p) => breezeRequest('/volunteers/update', { instance_id: p.instance_id, person_id: p.person_id, role_ids_json: p.role_ids_json }),
  'volunteers.listRoles': (p) => breezeRequest('/volunteers/list_roles', { instance_id: p.instance_id, show_quantity: p.show_quantity }),
  'volunteers.addRole': (p) => breezeRequest('/volunteers/add_role', { instance_id: p.instance_id, name: p.name, quantity: p.quantity }),
  'volunteers.removeRole': (p) => breezeRequest('/volunteers/remove_role', { instance_id: p.instance_id, role_id: p.role_id }),

  // ── Forms ──
  'forms.list': (p) => breezeRequest('/forms/list_forms', { is_archived: p.is_archived }),
  'forms.listFields': (p) => breezeRequest('/forms/list_form_fields', { form_id: p.form_id }),
  'forms.listEntries': (p) => breezeRequest('/forms/list_form_entries', { form_id: p.form_id, details: p.details }),
  'forms.removeEntry': (p) => breezeRequest('/forms/remove_form_entry', { entry_id: p.entry_id }),

  // ── Families ──
  'families.create': (p) => breezeRequest('/families/create', { people_ids_json: p.people_ids_json }),
  'families.destroy': (p) => breezeRequest('/families/destroy', { people_ids_json: p.people_ids_json }),
  'families.add': (p) => breezeRequest('/families/add', { people_ids_json: p.people_ids_json, target_person_id: p.target_person_id }),
  'families.remove': (p) => breezeRequest('/families/remove', { people_ids_json: p.people_ids_json }),

  // ── Account ──
  'account.summary': () => breezeRequest('/account/summary'),
  'account.log': (p) => breezeRequest('/account/list_log', { action: p.action, start: p.start, end: p.end, user_id: p.user_id, details: p.details, limit: p.limit }),
};

// Actions that mutate or destroy Breeze data — restricted to leader roles
const DESTRUCTIVE_ACTIONS = new Set([
  'people.update', 'people.delete', 'people.add',
  'tags.delete', 'tags.add', 'tags.assign', 'tags.unassign',
  'tags.addFolder', 'tags.deleteFolder',
  'events.add', 'events.delete',
  'attendance.add', 'attendance.delete',
  'volunteers.add', 'volunteers.remove', 'volunteers.update',
  'volunteers.addRole', 'volunteers.removeRole',
  'forms.removeEntry',
  'families.create', 'families.destroy', 'families.add', 'families.remove',
]);

const LEADER_ROLES = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'];
const SUPER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
  .split(",")
  .map(e => e.trim().toLowerCase())
  .filter(Boolean);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, ...params } = body;

    if (!action || !HANDLERS[action]) {
      return Response.json({ error: `Unknown action: ${action}. Available: ${Object.keys(HANDLERS).join(', ')}` }, { status: 400 });
    }

    // Security: Destructive operations require leader role
    if (DESTRUCTIVE_ACTIONS.has(action)) {
      const isLeader = LEADER_ROLES.includes(user.role) || SUPER_EMAILS.includes((user.email || "").toLowerCase());
      if (!isLeader) {
        console.warn(`[BreezeAPI] BLOCKED: ${user.email} (role: ${user.role}) attempted destructive action: ${action}`);
        return Response.json({ error: 'Forbidden: Leader access required for this operation' }, { status: 403 });
      }
    }

    console.log(`[BreezeAPI] User: ${user.email} (${user.role}), Action: ${action}`);
    const result = await HANDLERS[action](params);
    return Response.json({ success: true, data: result });
  } catch (error) {
    console.error(`[BreezeAPI] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});