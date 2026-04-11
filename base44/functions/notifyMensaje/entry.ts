import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const APP_URL = "https://naciondefe.com";

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
        
        const sermon = body.data;
        if (!sermon) {
            return Response.json({ status: 'ignored' });
        }

        const sermonUrl = `${APP_URL}/blog-predicaciones?sermon=${sermon.id}`;

        // Send to all users
        const allUsers = await base44.asServiceRole.entities.User.list();
        
        const notificationPromises = allUsers.map(u => 
            base44.asServiceRole.entities.Notificacion.create({
                user_email: u.email,
                title: "Nuevo Mensaje: " + sermon.title,
                message: `El predicador ${sermon.speaker || ''} ha compartido un nuevo mensaje.`,
                type: "mensaje",
                date: new Date().toISOString(),
                read: false
            })
        );
        
        // Email Template HTML
        const emailHtml = `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background-color: #171411; color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #D1AB5C;">
          <div style="padding: 40px 20px; text-align: center; background-color: #0F0D0B;">
            <h1 style="color: #D1AB5C; margin: 0; font-size: 24px; letter-spacing: 2px;">NACIÓN DE FE MICHIGAN</h1>
            <p style="color: #706B61; margin-top: 8px; font-size: 14px;">Nuevo Mensaje Publicado</p>
          </div>
          <div style="padding: 40px 30px; background-color: #171411;">
            <h2 style="margin: 0 0 15px 0; font-size: 28px; color: #ffffff;">${sermon.title}</h2>
            <p style="color: #D1AB5C; font-size: 18px; font-style: italic; margin-bottom: 30px;">Por ${sermon.speaker || 'NDFM'}</p>
            ${sermon.image ? `<img src="${sermon.image}" alt="" style="width: 100%; border-radius: 12px; margin-bottom: 24px;" />` : ''}
            <a href="${sermonUrl}" style="display: inline-block; background-color: #D1AB5C; color: #171411; text-decoration: none; padding: 16px 32px; border-radius: 30px; font-weight: bold; font-size: 16px;">Ver Mensaje Ahora</a>
            <p style="color: #706B61; font-size: 12px; margin-top: 24px; text-align: center;">Si el botón no funciona, copia este enlace: ${sermonUrl}</p>
          </div>
          <div style="padding: 20px; text-align: center; background-color: #0F0D0B; border-top: 1px solid rgba(209,171,92,0.2);">
            <p style="color: #706B61; font-size: 11px; margin: 0;">⛪ Nación de Fe Michigan — Casa Apostólica de Avivamiento</p>
          </div>
        </div>`;

        const subscribedUsers = allUsers.filter(u => u.notif_mensajes !== false);
        const emailPromises = subscribedUsers.map(u => 
            base44.asServiceRole.integrations.Core.SendEmail({
                to: u.email,
                subject: `🎥 Nuevo Mensaje: ${sermon.title}`,
                body: emailHtml
            }).catch(e => console.error("Error enviando email:", e))
        );

        // Telegram Push — use environment secrets
        const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
        const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID");
        let telegramPromise = Promise.resolve();
        if (telegramToken && telegramChatId) {
            telegramPromise = fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    chat_id: telegramChatId,
                    parse_mode: "HTML",
                    text: `🎥 <b>Nuevo Mensaje: ${sermon.title}</b>\n\n🗣 <i>Por ${sermon.speaker || 'NDFM'}</i>\n\n📺 <a href="${sermonUrl}">Ver el mensaje aquí</a>\n\n⛪ <b>Nación de Fe Michigan</b>`
                })
            }).catch(e => console.error("Telegram error", e));
        }

        await Promise.all([...notificationPromises, ...emailPromises, telegramPromise]);

        return Response.json({ success: true, notified: allUsers.length });
    } catch (error) {
        console.error("Error en notifyMensaje:", error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});