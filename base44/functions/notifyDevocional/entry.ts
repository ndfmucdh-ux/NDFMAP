import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://base44.app").replace(/\/+$/, "");
const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";

function buildDevocionalEmail({ devocional, devocionalUrl }) {
  const bgImage = devocional.image_url || "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80";
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,'Times New Roman',serif}
  .outer{padding:24px;background:#0F0D0B}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .hero{position:relative;height:280px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.15) 0%,rgba(23,20,17,0.98) 100%)}
  .hero-content{position:relative;z-index:1;padding:40px 32px 32px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:60px;height:60px;border-radius:50%;border:3px solid rgba(209,171,92,0.5);margin-bottom:20px;box-shadow:0 4px 24px rgba(209,171,92,0.35)}
  .body-section{padding:44px 36px}
  .cta-btn{display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:20px 52px;border-radius:50px;font-weight:900;font-size:16px;font-family:'DM Sans',Helvetica,Arial,sans-serif;letter-spacing:0.5px;box-shadow:0 8px 36px rgba(209,171,92,0.45)}
  .footer{padding:28px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
</style></head><body>
<div class="outer"><div class="container">
  <div class="hero" style="background-image:url('${bgImage}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p style="color:#D1AB5C;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 12px 0;font-family:sans-serif;font-weight:800">✨ DEVOCIONAL DEL DÍA</p>
      <h1 style="color:#ffffff;font-size:30px;margin:0;line-height:1.15;font-weight:900">${devocional.title}</h1>
      ${devocional.subtitulo ? `<p style="color:rgba(255,255,255,0.7);font-size:15px;margin-top:10px;font-style:italic;line-height:1.5">${devocional.subtitulo}</p>` : ''}
      ${devocional.categoria ? `<span style="display:inline-block;background:rgba(209,171,92,0.2);border:1px solid rgba(209,171,92,0.3);color:#D1AB5C;font-size:9px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;padding:6px 16px;border-radius:50px;margin-top:12px;font-family:sans-serif">${devocional.categoria}</span>` : ''}
    </div>
  </div>
  <div class="body-section">
    ${devocional.versiculo ? `
      <div style="background:rgba(209,171,92,0.06);border-left:4px solid #D1AB5C;border-radius:0 16px 16px 0;padding:24px;margin-bottom:28px">
        <p style="color:rgba(255,255,255,0.75);font-size:17px;font-style:italic;margin:0;line-height:1.8">📖 ${devocional.texto || devocional.versiculo}</p>
        <p style="color:#D1AB5C;font-size:11px;font-weight:bold;margin-top:12px;letter-spacing:2px;font-family:sans-serif">— ${devocional.versiculo}</p>
      </div>` : ''}
    <p style="color:rgba(255,255,255,0.7);font-size:16px;line-height:1.9;margin-bottom:28px">${(devocional.reflexion || '').substring(0, 300)}${(devocional.reflexion || '').length > 300 ? '...' : ''}</p>
    ${devocional.aplicacion ? `
      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px;margin-bottom:28px">
        <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 10px">🎯 APLICACIÓN PRÁCTICA</p>
        <p style="color:rgba(255,255,255,0.6);font-size:14px;line-height:1.7;margin:0">${(devocional.aplicacion || '').substring(0, 200)}...</p>
      </div>` : ''}
    <div style="text-align:center;padding:8px 0 16px">
      <a href="${devocionalUrl}" class="cta-btn">Leer Devocional Completo →</a>
    </div>
    <p style="color:#706B61;font-size:10px;margin-top:16px;text-align:center;font-family:sans-serif">Si el botón no funciona: <a href="${devocionalUrl}" style="color:#D1AB5C">${devocionalUrl}</a></p>
  </div>
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" style="width:40px;height:40px;border-radius:50%;margin:0 auto 14px;border:2px solid rgba(209,171,92,0.3);display:block"/>
    <p style="color:#706B61;font-size:11px;margin:0;font-family:sans-serif">⛪ <strong>Nación de Fe Michigan</strong> — Casa Apostólica de Avivamiento UCDH</p>
    <p style="color:#706B61;font-size:11px;margin-top:8px;font-family:sans-serif"><a href="${APP_URL}" style="color:#D1AB5C;text-decoration:none;font-weight:bold">Abrir app NDFM</a></p>
  </div>
</div></div></body></html>`;
}

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();

        // Only allow trigger invocations or admins
        const isTrigger = !!body?.event?.type;
        if (!isTrigger) {
            const user = await base44.auth.me().catch(() => null);
            if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
                return Response.json({ error: 'Forbidden' }, { status: 403 });
            }
        }

        const devocional = body.data;
        if (!devocional || !devocional.published) return Response.json({ status: 'ignored' });

        const devocionalUrl = `${APP_URL}/devocionales?id=${devocional.id}`;
        const subscriptions = await base44.asServiceRole.entities.SuscripcionDevocional.filter({ activa: true });
        
        const notificationPromises = subscriptions.map(sub => 
            base44.asServiceRole.entities.Notificacion.create({
                user_email: sub.user_email,
                title: "Nuevo Devocional: " + devocional.title,
                message: devocional.subtitulo || "Entra a leer el nuevo devocional del día.",
                type: "mensaje",
                date: new Date().toISOString(),
                read: false
            })
        );

        const emailHtml = buildDevocionalEmail({ devocional, devocionalUrl });

        const emailPromises = subscriptions.map(sub => 
            base44.asServiceRole.integrations.Core.SendEmail({
                to: sub.user_email,
                subject: `✨ Nuevo Devocional: ${devocional.title}`,
                body: emailHtml
            }).catch(e => console.error("Error enviando email:", e))
        );

        // Telegram Push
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
                    text: `✨ <b>Nuevo Devocional: ${devocional.title}</b>\n\n<i>${devocional.subtitulo || ''}</i>\n\n📖 <a href="${devocionalUrl}">Lee el devocional completo aquí</a>\n\n⛪ <b>Nación de Fe Michigan</b>`
                })
            }).catch(e => console.error("Telegram error", e));
        }

        await Promise.all([...notificationPromises, ...emailPromises, telegramPromise]);
        return Response.json({ success: true, notified: subscriptions.length });
    } catch (error) {
        console.error("Error en notifyDevocional:", error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});