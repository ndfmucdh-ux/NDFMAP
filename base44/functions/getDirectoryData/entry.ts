import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const SUPER_ADMIN_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
    .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Normalize: configured super-admin emails always count as super_admin,
        // even if their stored platform role differs (app owner role is immutable).
        const isSuper = SUPER_ADMIN_EMAILS.includes((user.email || "").toLowerCase());
        const ALLOWED_ROLES = ['admin', 'master_admin', 'super_admin', 'group_leader', 'casa_vida_leader', 'mentor', 'pastoral_care'];
        if (!isSuper && !ALLOWED_ROLES.includes(user.role)) {
            return Response.json({ error: 'Forbidden: Leadership role required' }, { status: 403 });
        }

        // Using service role to get full directory data for all users safely
        const allUsers = await base44.asServiceRole.entities.User.list('-created_date', 2000);
        
        const isBanned = (u) => /luis\s*querales|querales/i.test(`${u.full_name || ''} ${u.email || ''}`);
        const members = allUsers.filter(u => !isBanned(u)).map(u => ({
            id: u.id,
            full_name: u.full_name,
            email: u.email,
            role: u.role,
        }));

        const volunteers = await base44.asServiceRole.entities.TurnoVoluntario.list('-created_date', 1000);

        return Response.json({ members, volunteers });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});