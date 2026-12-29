import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://ndfmichigan.org").replace(/\/+$/, "");

function sanitizeTelegramText(text) {
  return String(text || '').replace(/\bDios\b/g, 'el Padre').replace(/\bdios\b/g, 'el padre').replace(/\bGod\b/g, 'the Father').replace(/\bgod\b/g, 'the father').replace(/\ba el Padre\b/g, 'al Padre');
}
async function sendTelegramNotice(token, chatIds, message) {
  const chunks = []; let remaining = sanitizeTelegramText(message);
  while (remaining.length > 4000) { const point = Math.max(remaining.lastIndexOf('\n\n', 4000), remaining.lastIndexOf('\n', 4000), remaining.lastIndexOf(' ', 4000)); const end = point > 0 ? point : 4000; chunks.push(remaining.slice(0, end)); remaining = remaining.slice(end).trimStart(); }
  if (remaining) chunks.push(remaining);
  const results = [];
  for (const chatId of chatIds) {
    let success = true; let error = '';
    for (const text of chunks) { try { const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }) }); const result = await response.json(); if (!result.ok) { success = false; error = result.description || 'Telegram API error'; break; } } catch (cause) { success = false; error = cause.message; break; } await new Promise(resolve => setTimeout(resolve, 180)); }
    results.push({ chat_id: chatId, success, error });
  }
  return results;
}

function buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, footerNote, department, senderName, senderEmail }) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,'Times New Roman',serif;-webkit-text-size-adjust:100%}
  .outer{padding:24px;background:#0F0D0B}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .hero{position:relative;height:260px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.2) 0%,rgba(23,20,17,0.97) 100%)}
  .hero-content{position:relative;z-index:1;padding:40px 32px 32px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:56px;height:56px;border-radius:50%;border:3px solid rgba(209,171,92,0.5);margin-bottom:16px;box-shadow:0 4px 20px rgba(209,171,92,0.3)}
  .tag{color:#D1AB5C;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 10px 0;font-family:'DM Sans',Helvetica,Arial,sans-serif;font-weight:800}
  .hero-title{color:#ffffff;font-size:28px;margin:0;line-height:1.15;font-weight:900}
  .hero-sub{color:rgba(255,255,255,0.7);font-size:15px;margin-top:8px;font-style:italic;line-height:1.5}
  .body-section{padding:40px 32px}
  .scripture-box{background:rgba(209,171,92,0.06);border-left:4px solid #D1AB5C;border-radius:0 16px 16px 0;padding:20px 24px;margin-bottom:24px}
  .scripture-text{color:rgba(255,255,255,0.75);font-size:16px;font-style:italic;margin:0;line-height:1.7}
  .scripture-ref{color:#D1AB5C;font-size:11px;font-weight:bold;margin-top:10px;letter-spacing:1.5px;display:block;font-family:'DM Sans',Helvetica,Arial,sans-serif}
  .body-text{color:rgba(255,255,255,0.7);font-size:16px;line-height:1.85;margin-bottom:24px}
  .cta-wrap{text-align:center;padding:8px 0 16px}
  .cta-btn{display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:18px 48px;border-radius:50px;font-weight:900;font-size:15px;font-family:'DM Sans',Helvetica,Arial,sans-serif;letter-spacing:0.5px;box-shadow:0 8px 32px rgba(209,171,92,0.4)}
  .divider{height:1px;background:rgba(209,171,92,0.12);margin:32px 0}
  .footer{padding:28px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
  .footer-logo{width:36px;height:36px;border-radius:50%;margin:0 auto 12px;border:2px solid rgba(209,171,92,0.3)}
  .footer-text{color:#706B61;font-size:11px;margin:0;line-height:1.6;font-family:'DM Sans',Helvetica,Arial,sans-serif}
  .footer-link{color:#D1AB5C;text-decoration:none;font-weight:bold}
  .fallback{color:#706B61;font-size:10px;margin-top:16px;text-align:center;font-family:'DM Sans',Helvetica,Arial,sans-serif}
  .fallback a{color:#D1AB5C}
</style></head><body>
<div class="outer">
<div class="container">
  <div class="hero" style="background-image:url('${bgImage || "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80"}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p class="tag">${tag || "NACIÓN DE FE MICHIGAN"}</p>
      <h1 class="hero-title">${title}</h1>
      ${subtitle ? `<p class="hero-sub">${subtitle}</p>` : ''}
    </div>
  </div>
  <div class="body-section">
    ${bodyHtml}
    ${ctaText ? `<div class="cta-wrap"><a href="${ctaUrl || APP_URL}" class="cta-btn">${ctaText}</a></div>
    <p class="fallback">Si el botón no funciona: <a href="${ctaUrl || APP_URL}">${ctaUrl || APP_URL}</a></p>` : ''}
  </div>
  ${senderName ? `<div style="background:rgba(255,255,255,0.03);border-top:1px solid rgba(255,255,255,0.06);padding:18px 32px;display:flex;align-items:center;gap:12px">
    <div style="width:32px;height:32px;border-radius:50%;background:rgba(209,171,92,0.15);display:flex;align-items:center;justify-content:center;color:#D1AB5C;font-size:13px;font-weight:bold">${(senderName || 'N')[0].toUpperCase()}</div>
    <div><p style="color:rgba(255,255,255,0.8);font-size:12px;font-weight:bold;margin:0">Enviado por ${senderName}</p><p style="color:rgba(255,255,255,0.35);font-size:10px;margin:2px 0 0">${senderEmail || ''} · ${department ? `Depto: ${department}` : 'NDFM'}</p></div>
  </div>` : ''}
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" class="footer-logo"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong> — Awaken Apostolic Network</p>
    ${department ? `<p class="footer-text" style="margin-top:4px;color:#D1AB5C;font-weight:bold">${department}</p>` : ''}
    ${footerNote ? `<p class="footer-text" style="margin-top:8px;font-style:italic">${footerNote}</p>` : ''}
    <p class="footer-text" style="margin-top:12px">
      <a href="${APP_URL}?open_app=1" class="footer-link">Abrir app NDFM</a> · <a href="https://apps.apple.com/app/id6826123204" class="footer-link">App Store</a>
    </p>
    <p class="footer-text" style="margin-top:8px;font-size:9px;color:#555">Este email fue generado automáticamente · © ${new Date().getFullYear()} Awaken Apostolic Network – Todos los derechos reservados</p>
  </div>
</div>
</div>
</body></html>`;
}

Deno.serve(async (req) => {
  let base44;
  try {
    base44 = createClientFromRequest(req);
  } catch (err) {
    return Response.json({ error: "SDK init failed: " + err.message }, { status: 500 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const args = body.args || body;
    const expectedSecret = Deno.env.get("AUTOMATION_SHARED_SECRET") || "";
    const isScheduledAutomation = Boolean(expectedSecret) && args.automation_token === expectedSecret;
    const hasInternalTrigger = Boolean(req.headers.get("x-base44-automation-id") || req.headers.get("x-base44-workflow-id"));

    // Security: Allow admin roles or verified scheduled automation calls only.
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      const caller = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(caller?.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!isScheduledAutomation && !hasInternalTrigger) {
      return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
    }

    const users = await base44.asServiceRole.entities.User.list("-created_date", 10);
    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const candidateUsers = users.filter(u => u.created_date >= cutoff && u.email);
    // Deduplicate against already-sent welcome notifications so 5-min polling never sends 3x duplicates!
    const existingWelcomes = await base44.asServiceRole.entities.Notificacion.filter({ title: "¡Bienvenido(a)!" }, "-created_date", 50).catch(() => []);
    const alreadySentEmails = new Set(existingWelcomes.map(n => String(n.user_email || "").toLowerCase()));
    const newUsers = candidateUsers.filter(u => !alreadySentEmails.has(String(u.email).toLowerCase()));
    
    if (newUsers.length === 0) {
      return Response.json({ success: true, message: "No new users in last 15 min", totalUsers: users.length });
    }

    let processed = 0;

    for (const user of newUsers) {
      const name = user.full_name || "Familia";
      
      const html = buildNdfmEmail({
        tag: "BIENVENIDO A LA FAMILIA",
        title: `¡Bienvenido(a), ${name}!`,
        subtitle: "Tu hogar espiritual te espera",
        bgImage: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80",
        bodyHtml: `
          <p class="body-text">Nos alegra mucho tenerte en <strong style="color:#D1AB5C">Nación de Fe Michigan</strong>. Aquí encontrarás una comunidad real donde crecer en tu fe y desarrollar tu propósito.</p>
          <div class="scripture-box">
            <p class="scripture-text">"Porque yo sé los planes que tengo para vosotros —declara el Señor— planes de bienestar y no de calamidad, para daros un futuro y una esperanza."</p>
            <span class="scripture-ref">— JEREMÍAS 29:11</span>
          </div>
          <p class="body-text">Te recomendamos tomar nuestra <strong style="color:#D1AB5C">Guía Virtual</strong> para conocer todas las secciones: Sagradas Escrituras, Chat, Eventos, Casas de Vida y mucho más.</p>`,
        ctaText: "Comenzar Guía Virtual →",
        ctaUrl: `${APP_URL}/virtual-tour?open_app=1`,
        department: "Bienvenida",
        senderName: "Equipo NDFM",
        footerNote: "Has recibido este email porque te registraste en la app de Nación de Fe Michigan."
      });

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        from_name: "Nación de Fe Michigan",
        subject: "🙏 ¡Bienvenido(a) a Nación de Fe Michigan!",
        body: html
      });

      const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
      const chatIds = (Deno.env.get("TELEGRAM_CHAT_ID") || "").split(',').map(value => value.trim()).filter(Boolean);
      if (token && chatIds.length) {
        const delivery = await sendTelegramNotice(token, chatIds, `👋 Nuevo: ${name} (${user.email})`);
        console.info('Welcome Telegram delivery:', delivery);
      }

      await base44.asServiceRole.entities.Notificacion.create({
        title: "¡Bienvenido(a)!",
        message: `Hola ${name}, explora devocionales, eventos y más.`,
        type: "sistema",
        date: new Date().toISOString(),
        user_email: user.email,
        sent_by: "Sistema"
      });

      processed++;
    }
    
    return Response.json({ success: true, processed });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});