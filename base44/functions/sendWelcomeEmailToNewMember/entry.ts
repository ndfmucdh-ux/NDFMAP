import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://ndfmichigan.org").replace(/\/+$/, "");
const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";

function buildEmailTemplate({ title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, footerNote }) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,serif}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:20px;overflow:hidden;border:1px solid rgba(209,171,92,0.3)}
  .hero{position:relative;height:220px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.4) 0%,rgba(23,20,17,0.95) 100%)}
  .hero-content{position:relative;z-index:1;padding:30px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:56px;height:56px;border-radius:50%;border:2px solid rgba(209,171,92,0.5);margin-bottom:16px}
  .body-section{padding:40px 30px}
  .cta-btn{display:inline-block;background:#D1AB5C;color:#171411;text-decoration:none;padding:16px 40px;border-radius:30px;font-weight:bold;font-size:16px;margin-top:24px}
  .footer{padding:24px 30px;text-align:center;border-top:1px solid rgba(209,171,92,0.15);background:#0F0D0B}
</style></head><body>
<div style="padding:20px;background:#0F0D0B">
<div class="container">
  <div class="hero" style="background-image:url('${bgImage || "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80"}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p style="color:#D1AB5C;font-size:10px;letter-spacing:3px;text-transform:uppercase;margin:0 0 8px 0;font-family:sans-serif;font-weight:bold">NACIÓN DE FE MICHIGAN</p>
      <h1 style="color:#ffffff;font-size:26px;margin:0;line-height:1.2">${title}</h1>
      ${subtitle ? `<p style="color:rgba(255,255,255,0.7);font-size:15px;margin-top:8px;font-style:italic">${subtitle}</p>` : ''}
    </div>
  </div>
  <div class="body-section">
    ${bodyHtml}
    ${ctaText ? `<div style="text-align:center"><a href="${ctaUrl}" class="cta-btn">${ctaText}</a></div>` : ''}
    ${ctaUrl ? `<p style="color:#706B61;font-size:11px;margin-top:20px;text-align:center">Si el botón no funciona: <a href="${ctaUrl}" style="color:#D1AB5C">${ctaUrl}</a></p>` : ''}
  </div>
  <div class="footer">
    <p style="color:#706B61;font-size:11px;margin:0">⛪ Nación de Fe Michigan — Awaken Apostolic Network</p>
    <p style="color:#706B61;font-size:11px;margin-top:8px"><a href="${APP_URL}?open_app=1" style="color:#D1AB5C;text-decoration:none;font-weight:bold">Abrir App NDFM</a> · <a href="https://apps.apple.com/app/id6826123204" style="color:#D1AB5C;text-decoration:none;font-weight:bold">App Store</a></p>
    ${footerNote ? `<p style="color:#504B44;font-size:10px;margin-top:8px">${footerNote}</p>` : ''}
  </div>
</div>
</div>
</body></html>`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    // Security: Allow admin roles or verified scheduled automation only (block anonymous calls!)
    const body = await req.json().catch(() => ({}));
    const expectedSecret = Deno.env.get("AUTOMATION_SHARED_SECRET") || "";
    const hasSecret = Boolean(expectedSecret) && (body.automation_token === expectedSecret || req.headers.get("x-automation-secret") === expectedSecret);
    const hasInternalTrigger = Boolean(req.headers.get("x-base44-automation-id") || req.headers.get("x-base44-workflow-id"));
    const isAuth = await base44.auth.isAuthenticated().catch(() => false);
    if (isAuth) {
      const caller = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(caller?.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!hasSecret && !hasInternalTrigger) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const newUsers = users.filter(u => new Date(u.created_date) > yesterday);
    
    if (newUsers.length === 0) return Response.json({ success: true, message: "No new users" });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');

    function utf8ToBase64url(str) {
      const bytes = new TextEncoder().encode(str);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
      return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    
    for (const user of newUsers) {
      if (!user.email) continue;

      const html = buildEmailTemplate({
        title: `¡Bienvenido a la Familia, ${user.full_name || 'amigo'}!`,
        subtitle: "Tu viaje espiritual comienza aquí",
        bgImage: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80",
        bodyHtml: `
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.8;margin-bottom:20px">
            Nos alegra mucho tenerte en <strong style="color:#D1AB5C">Nación de Fe Michigan</strong>. Aquí encontrarás una comunidad real donde crecer en tu fe y desarrollar tu propósito.
          </p>
          <div style="background:rgba(209,171,92,0.08);border-left:4px solid #D1AB5C;border-radius:0 12px 12px 0;padding:20px;margin-bottom:24px">
            <p style="color:rgba(255,255,255,0.7);font-size:15px;font-style:italic;margin:0;line-height:1.6">
              "Porque somos hechura suya, creados en Cristo Jesús para buenas obras."
            </p>
            <p style="color:#D1AB5C;font-size:11px;font-weight:bold;margin-top:8px;letter-spacing:1px">— EFESIOS 2:10</p>
          </div>
          <p style="color:rgba(255,255,255,0.6);font-size:14px;line-height:1.7">
            Te recomendamos tomar nuestra <strong style="color:#D1AB5C">Guía Virtual</strong> para conocer todas las secciones de la app: Sagradas Escrituras, Chat, Eventos, Casas de Vida y mucho más.
          </p>`,
        ctaText: "Comenzar Guía Virtual →",
        ctaUrl: `${APP_URL}/virtual-tour?open_app=1`,
        footerNote: "Has recibido este email porque te registraste en la app de Nación de Fe Michigan."
      });

      const emailBody = [
        `To: ${user.email}`,
        'Subject: =?utf-8?B?' + btoa(unescape(encodeURIComponent('🎉 ¡Bienvenido a Nación de Fe Michigan!'))) + '?=',
        'Content-Type: text/html; charset=utf-8',
        'MIME-Version: 1.0',
        '',
        html
      ].join('\r\n');

      const encodedEmail = utf8ToBase64url(emailBody);

      await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw: encodedEmail })
      });
    }

    return Response.json({ success: true, count: newUsers.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});