import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Using service role to get full directory data for all users safely
        const allUsers = await base44.asServiceRole.entities.User.list();
        
        const members = allUsers.map(u => ({
            id: u.id,
            full_name: u.full_name,
            email: u.email,
            role: u.role,
        }));

        const volunteers = await base44.asServiceRole.entities.TurnoVoluntario.list();

        return Response.json({ members, volunteers });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});