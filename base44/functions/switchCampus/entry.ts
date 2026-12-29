import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const MASTER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
  .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const { campus_id, access_code } = body || {};
    if (!campus_id) {
      return Response.json({ error: 'campus_id is required' }, { status: 400 });
    }

    // Verify the campus exists and is active
    const campuses = await base44.asServiceRole.entities.Campus.filter({ id: campus_id });
    if (!campuses || campuses.length === 0) {
      return Response.json({ error: 'Campus not found' }, { status: 404 });
    }

    const campus = campuses[0];

    // Security: Only allow switching to active campuses
    const userEmail = (user.email || "").toLowerCase();
    if (campus.status !== 'active') {
      const isMaster = ['master_admin', 'super_admin'].includes(user.role) || MASTER_EMAILS.includes(userEmail);
      if (!isMaster) {
        return Response.json({ error: 'Campus is not active' }, { status: 403 });
      }
    }

    // Security: Verify campus access code if campus defines one and caller is not a leader
    const isLeader = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'].includes(user.role) || MASTER_EMAILS.includes(userEmail);
    if (!isLeader && campus.code) {
      const provided = String(access_code || '').trim().toUpperCase();
      if (provided !== String(campus.code).trim().toUpperCase()) {
        return Response.json({ error: 'Invalid or missing campus access code' }, { status: 403 });
      }
    }

    const previousCampusId = user.campus_id;

    // Update user's campus_id
    await base44.asServiceRole.entities.User.update(user.id, { campus_id });

    // Update new campus member count (and old campus if changed)
    const allUsers = await base44.asServiceRole.entities.User.filter({ campus_id });
    await base44.asServiceRole.entities.Campus.update(campus_id, {
      member_count: allUsers.length
    });
    if (previousCampusId && previousCampusId !== campus_id) {
      const prevUsers = await base44.asServiceRole.entities.User.filter({ campus_id: previousCampusId }).catch(() => []);
      await base44.asServiceRole.entities.Campus.update(previousCampusId, {
        member_count: prevUsers.length
      }).catch(() => {});
    }

    console.log(`[SwitchCampus] ${user.email} → ${campus.name} (${campus_id})`);

    return Response.json({
      success: true,
      campus_id,
      campus_name: campus.name,
      message: `Switched to ${campus.name}`
    });
  } catch (error) {
    console.error(`[SwitchCampus] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});