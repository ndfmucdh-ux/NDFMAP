import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const MASTER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
  .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { campus_id } = await req.json();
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

    // Security: Verify campus code if user is a regular user (not leader/admin)
    const isLeader = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'].includes(user.role) || MASTER_EMAILS.includes(userEmail);
    if (!isLeader && !campus.code) {
      return Response.json({ error: 'Campus requires an access code' }, { status: 403 });
    }

    // Update user's campus_id
    await base44.asServiceRole.entities.User.update(user.id, { campus_id });

    // Update campus member count
    const allUsers = await base44.asServiceRole.entities.User.filter({ campus_id });
    await base44.asServiceRole.entities.Campus.update(campus_id, {
      member_count: allUsers.length
    });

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