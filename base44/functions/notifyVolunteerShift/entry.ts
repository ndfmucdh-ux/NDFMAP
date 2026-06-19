import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://base44.app").replace(/\/+$/, "");

function buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, department, senderName, footerNote }) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,'Times New Roman',serif}
  .outer{padding:24px;background:#0F0D0B}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .hero{position:relative;height:220px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.2) 0%,rgba(23,20,17,0.97) 100%)}
  .hero-content{position:relative;z-index:1;padding:32px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:48px;height:48px;border-radius:50%;border:3px solid rgba(209,171,92,0.5);margin-bottom:12px;box-shadow:0 4px 20px rgba(209,171,92,0.3)}
  .tag{color:#D1AB5C;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 8px;font-family:sans-serif;font-weight:800}
  .hero-title{color:#fff;font-size:24px;margin:0;line-height:1.15;font-weight:900}
  .hero-sub{color:rgba(255,255,255,0.7);font-size:14px;margin-top:6px;font-style:italic}
  .body-section{padding:32px}
  .body-text{color:rgba(255,255,255,0.7);font-size:15px;line-height:1.85;margin-bottom:20px}
  .info-box{background:rgba(209,171,92,0.06);border-left:4px solid #D1AB5C;border-radius:0 16px 16px 0;padding:20px 24px;margin-bottom:24px}
  .scripture-box{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:16px 20px;margin-bottom:20px;text-align:center}
  .cta-wrap{text-align:center;padding:8px 0 16px}
  .cta-btn{display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:16px 40px;border-radius:50px;font-weight:900;font-size:14px;font-family:sans-serif;box-shadow:0 8px 32px rgba(209,171,92,0.4)}
  .footer{padding:24px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
  .footer-text{color:#706B61;font-size:11px;margin:0;line-height:1.6;font-family:sans-serif}
  .footer-link{color:#D1AB5C;text-decoration:none;font-weight:bold}
</style></head><body>
<div class="outer"><div class="container">
  <div class="hero" style="background-image:url('${bgImage||"https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1200&q=80"}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p class="tag">${tag||"NACIÓN DE FE MICHIGAN"}</p>
      <h1 class="hero-title">${title}</h1>
      ${subtitle?`<p class="hero-sub">${subtitle}</p>`:''}
    </div>
  </div>
  <div class="body-section">
    ${bodyHtml}
    ${ctaText?`<div class="cta-wrap"><a href="${ctaUrl||APP_URL}" class="cta-btn">${ctaText}</a></div>`:''}
  </div>
  ${senderName?`<div style="background:rgba(255,255,255,0.03);border-top:1px solid rgba(255,255,255,0.06);padding:16px 32px;display:flex;align-items:center;gap:12px">
    <div style="width:28px;height:28px;border-radius:50%;background:rgba(209,171,92,0.15);display:flex;align-items:center;justify-content:center;color:#D1AB5C;font-size:12px;font-weight:bold">${(senderName)[0]}</div>
    <div><p style="color:rgba(255,255,255,0.8);font-size:11px;font-weight:bold;margin:0">Enviado por ${senderName}</p><p style="color:rgba(255,255,255,0.35);font-size:9px;margin:2px 0 0">${department?`Depto: ${department}`:'NDFM'}</p></div>
  </div>`:''}
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" style="width:32px;height:32px;border-radius:50%;margin:0 auto 10px;border:2px solid rgba(209,171,92,0.3);display:block"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong> — Casa Apostólica de Avivamiento UCDH</p>
    ${department?`<p class="footer-text" style="margin-top:4px;color:#D1AB5C;font-weight:bold">${department}</p>`:''}
    ${footerNote?`<p class="footer-text" style="margin-top:8px;font-style:italic">${footerNote}</p>`:''}
    <p class="footer-text" style="margin-top:10px"><a href="${APP_URL}" class="footer-link">Abrir app NDFM</a></p>
    <p class="footer-text" style="margin-top:6px;font-size:9px;color:#555">Email generado automáticamente · © ${new Date().getFullYear()} UCDH</p>
  </div>
</div></div></body></html>`;
}

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const base44 = createClientFromRequest(req);

    const { event, data, old_data } = payload;

    // Only allow trigger invocations or admins
    const isTrigger = !!event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (!data) return Response.json({ success: true, skipped: true });

    const wasAssigned = event?.type === 'create'
      ? !!data.voluntario_email
      : data.voluntario_email && data.voluntario_email !== old_data?.voluntario_email;

    if (!wasAssigned || !data.voluntario_email) {
      return Response.json({ success: true, skipped: true });
    }

    const html = buildNdfmEmail({
      tag: "TURNO ASIGNADO",
      title: "¡Gracias por Servir!",
      subtitle: `Se te ha asignado un turno en ${data.area}`,
      bodyHtml: `
        <p class="body-text">Se te ha asignado un turno de voluntariado en <strong style="color:#D1AB5C">Nación de Fe Michigan</strong>.</p>
        <div class="info-box">
          <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 12px">📋 DETALLES DEL TURNO</p>
          <p style="color:rgba(255,255,255,0.8);font-size:16px;font-weight:bold;margin:0 0 8px">🏛️ ${data.area}</p>
          <p style="color:rgba(255,255,255,0.7);font-size:14px;margin:0">📅 ${data.date} &nbsp; ⏰ ${data.time || 'Por confirmar'}</p>
        </div>
        <div class="scripture-box">
          <p style="color:rgba(255,255,255,0.5);font-size:13px;font-style:italic;margin:0">"Cada uno ponga al servicio de los demás el don que haya recibido."</p>
          <p style="color:#D1AB5C;font-size:10px;font-weight:bold;margin:6px 0 0;letter-spacing:1.5px">— 1 PEDRO 4:10</p>
        </div>`,
      ctaText: "Ver Mi Panel de Voluntario →",
      ctaUrl: `${APP_URL}/panel-voluntarios`,
      department: "Voluntarios",
      senderName: "Coordinación de Voluntarios"
    });

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: data.voluntario_email,
      subject: `📋 Turno de Voluntariado Asignado — ${data.area} | NDFM`,
      body: html
    }).catch(e => console.error("Email error:", e));

    // Telegram notification
    const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
    const chatId = (Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();
    if (botToken && chatId) {
      const telegramMsg = `🙋‍♂️ <b>Voluntario Asignado</b>\n\n📋 <b>Área:</b> ${data.area}\n📅 <b>Fecha:</b> ${data.date}\n⏰ <b>Hora:</b> ${data.time || 'Por confirmar'}\n👤 <b>Voluntario:</b> ${data.voluntario_email}\n\n✅ Turno confirmado automáticamente`;
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: telegramMsg, parse_mode: 'HTML' }),
      }).catch(e => console.error("Telegram error:", e));
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});