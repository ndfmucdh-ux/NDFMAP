import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const SUPER_ADMIN_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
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

    // Only super admin emails can run this
    if (!SUPER_ADMIN_EMAILS.includes((user.email || "").toLowerCase())) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { action } = body;

    if (action === 'init_super_admins') {
      const allUsers = await base44.asServiceRole.entities.User.list("-created_date", 500);
      const results = [];
      
      for (const u of allUsers) {
        if (SUPER_ADMIN_EMAILS.includes((u.email || "").toLowerCase())) {
          try {
            await base44.asServiceRole.entities.User.update(u.id, { 
              role: 'super_admin', 
              status: 'active' 
            });
            results.push({ email: u.email, updated: true });
          } catch (e) {
            // App owner role can't be changed via API — they're already admin+
            results.push({ email: u.email, updated: false, reason: e.message });
          }
        }
      }
      return Response.json({ success: true, results });
    }

    if (action === 'approve_user') {
      const { userId, assignRole } = body;
      if (!userId) return Response.json({ error: 'userId required' }, { status: 400 });

      const ALLOWED_ROLES = ['user', 'admin', 'group_leader', 'casa_vida_leader', 'mentor', 'pastoral_care', 'master_admin', 'super_admin'];
      const safeRole = ALLOWED_ROLES.includes(assignRole) ? assignRole : 'user';

      await base44.asServiceRole.entities.User.update(userId, {
        status: 'active',
        role: safeRole,
        approved_by: user.email,
        approved_date: new Date().toISOString()
      });
      return Response.json({ success: true });
    }

    if (action === 'update_user') {
      const { userId, data } = body;
      if (!userId || !data) return Response.json({ error: 'userId and data required' }, { status: 400 });

      // SECURITY: only allow a known set of editable fields. Prevents writing
      // unexpected/internal fields into the User record via this admin endpoint.
      const ALLOWED_FIELDS = ['role', 'status', 'campus_id', 'full_name', 'phone', 'approved_by', 'approved_date'];
      const sanitized = {};
      for (const k of ALLOWED_FIELDS) {
        if (k in data) sanitized[k] = data[k];
      }
      const ALLOWED_ROLES = ['user', 'admin', 'group_leader', 'casa_vida_leader', 'mentor', 'pastoral_care', 'master_admin', 'super_admin'];
      const ALLOWED_STATUSES = ['active', 'pending_approval', 'blocked'];
      if ('role' in sanitized && !ALLOWED_ROLES.includes(sanitized.role)) {
        return Response.json({ error: 'Invalid role' }, { status: 400 });
      }
      if ('status' in sanitized && !ALLOWED_STATUSES.includes(sanitized.status)) {
        return Response.json({ error: 'Invalid status' }, { status: 400 });
      }
      if (Object.keys(sanitized).length === 0) {
        return Response.json({ error: 'No permitted fields to update' }, { status: 400 });
      }

      await base44.asServiceRole.entities.User.update(userId, sanitized);
      return Response.json({ success: true });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});