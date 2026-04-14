import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const APP_URL = "https://naciondefe.com";
const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";

function buildEmailTemplate({ title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage }) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,serif}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:20px;overflow:hidden;border:1px solid rgba(209,171,92,0.3)}
  .hero{position:relative;height:220px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.3) 0%,rgba(23,20,17,0.95) 100%)}
  .hero-content{position:relative;z-index:1;padding:30px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:48px;height:48px;border-radius:50%;border:2px solid rgba(209,171,92,0.5);margin-bottom:12px}
  .body-section{padding:40px 30px}
  .cta-btn{display:inline-block;background:#D1AB5C;color:#171411;text-decoration:none;padding:16px 40px;border-radius:30px;font-weight:bold;font-size:16px;margin-top:24px}
  .footer{padding:24px 30px;text-align:center;border-top:1px solid rgba(209,171,92,0.15);background:#0F0D0B}
</style></head><body>
<div style="padding:20px;background:#0F0D0B">
<div class="container">
  <div class="hero" style="background-image:url('${bgImage}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p style="color:#D1AB5C;font-size:10px;letter-spacing:3px;text-transform:uppercase;margin:0 0 6px 0;font-family:sans-serif;font-weight:bold">DEVOCIONAL DEL DÍA</p>
      <h1 style="color:#ffffff;font-size:24px;margin:0;line-height:1.2">${title}</h1>
      ${subtitle ? `<p style="color:rgba(255,255,255,0.7);font-size:14px;margin-top:6px;font-style:italic">${subtitle}</p>` : ''}
    </div>
  </div>
  <div class="body-section">${bodyHtml}
    <div style="text-align:center"><a href="${ctaUrl}" class="cta-btn">${ctaText}</a></div>
    <p style="color:#706B61;font-size:11px;margin-top:20px;text-align:center">Si el botón no funciona: <a href="${ctaUrl}" style="color:#D1AB5C">${ctaUrl}</a></p>
  </div>
  <div class="footer">
    <p style="color:#706B61;font-size:11px;margin:0">⛪ Nación de Fe Michigan — Casa Apostólica de Avivamiento UCDH</p>
  </div>
</div>
</div>
</body></html>`;
}

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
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

        const bgImage = devocional.image_url || "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80";
        const emailHtml = buildEmailTemplate({
            title: devocional.title,
            subtitle: devocional.subtitulo || "",
            bgImage,
            ctaText: "Leer Devocional Ahora →",
            ctaUrl: devocionalUrl,
            bodyHtml: `
              ${devocional.versiculo ? `<div style="background:rgba(209,171,92,0.08);border-left:4px solid #D1AB5C;border-radius:0 12px 12px 0;padding:16px;margin-bottom:20px">
                <p style="color:rgba(255,255,255,0.7);font-size:15px;font-style:italic;margin:0;line-height:1.6">📖 ${devocional.texto || devocional.versiculo}</p>
                <p style="color:#D1AB5C;font-size:11px;font-weight:bold;margin-top:8px;letter-spacing:1px">— ${devocional.versiculo}</p>
              </div>` : ''}
              <p style="color:rgba(255,255,255,0.7);font-size:15px;line-height:1.8;margin-bottom:20px">${(devocional.reflexion || '').substring(0, 200)}${(devocional.reflexion || '').length > 200 ? '...' : ''}</p>`
        });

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