import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const PROTECTED_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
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

        // Security: Prevent deletion of super admin accounts
        if (PROTECTED_EMAILS.includes((user.email || "").toLowerCase())) {
            return Response.json({ error: 'Protected accounts cannot be deleted' }, { status: 403 });
        }

        // Security: Prevent admin deletion without confirmation
        if (['admin', 'master_admin', 'super_admin'].includes(user.role)) {
            return Response.json({ error: 'Admin accounts must be deleted by a super admin' }, { status: 403 });
        }

        console.log(`[DeleteAccount] User ${user.email} (${user.full_name}) requested account deletion`);

        // Clean up user's private PII entities before deleting the User record
        const email = user.email;
        const piiEntities = [
            'NotaEspiritual', 'NotaBiblica', 'DiarioOracion',
            'MiembroFamilia', 'PeticionOracion', 'Notificacion'
        ];
        await Promise.allSettled(piiEntities.map(async (entityName) => {
            try {
                const api = base44.asServiceRole.entities[entityName];
                if (!api?.filter || !api?.delete) return;
                const rows = await api.filter({ created_by: email }, '-created_date', 200).catch(() => []);
                for (const row of rows || []) {
                    if (row?.id) await api.delete(row.id).catch(() => {});
                }
            } catch {}
        }));

        // Delete user's own record using service role
        await base44.asServiceRole.entities.User.delete(user.id);
        
        return Response.json({ success: true });
    } catch (error) {
        console.error(`[DeleteAccount] Error: ${error.message}`);
        return Response.json({ error: error.message }, { status: 500 });
    }
});