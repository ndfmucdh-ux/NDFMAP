import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // This is a webhook/automation function triggered by entity creation
        const payload = await req.json();
        
        // We expect an entity automation payload
        if (payload.event?.type !== 'create' || payload.event?.entity_name !== 'MensajeChat') {
            return Response.json({ success: true, message: "Ignored" });
        }

        const data = payload.data;
        if (!data || !data.text) {
            return Response.json({ success: true, message: "No text" });
        }

        // Check for mentions: @Name
        const mentionRegex = /@([a-zA-Z0-9_]+)/g;
        const mentions = [...data.text.matchAll(mentionRegex)].map(m => m[1]);

        if (mentions.length > 0) {
            // Get all users
            const users = await base44.asServiceRole.entities.User.list('-created_date', 1000);
            
            for (const mention of mentions) {
                // Find user by profile_name or full_name containing the mention (case-insensitive)
                const mentionedUser = users.find(u => {
                    const name1 = (u.profile_name || "").toLowerCase().replace(/\s+/g, '');
                    const name2 = (u.full_name || "").toLowerCase().replace(/\s+/g, '');
                    const m = mention.toLowerCase();
                    return name1.includes(m) || name2.includes(m);
                });

                if (mentionedUser && mentionedUser.email !== data.user_email) {
                    // Create notification
                    await base44.asServiceRole.entities.Notificacion.create({
                        title: "Nueva mención en chat",
                        message: `${data.user_name} te mencionó en el canal ${data.canal}: "${data.text}"`,
                        type: "mensaje",
                        date: new Date().toISOString(),
                        read: false,
                        user_email: mentionedUser.email
                    });
                }
            }
        }

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});