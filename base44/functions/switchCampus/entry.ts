import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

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

    // Verify the campus exists
    const campuses = await base44.asServiceRole.entities.Campus.filter({ id: campus_id });
    if (!campuses || campuses.length === 0) {
      return Response.json({ error: 'Campus not found' }, { status: 404 });
    }

    // Update user's campus_id
    await base44.asServiceRole.entities.User.update(user.id, { campus_id });

    // Update campus member count if user is joining a new campus
    const campus = campuses[0];
    const allUsers = await base44.asServiceRole.entities.User.filter({ campus_id });
    await base44.asServiceRole.entities.Campus.update(campus_id, {
      member_count: allUsers.length
    });

    return Response.json({
      success: true,
      campus_id,
      campus_name: campus.name,
      message: `Switched to ${campus.name}`
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});