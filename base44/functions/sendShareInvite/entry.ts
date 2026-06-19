import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://base44.app").replace(/\/+$/, "");

function buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, department, senderName, senderEmail, footerNote }) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,'Times New Roman',serif}
  .outer{padding:24px;background:#0F0D0B}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .hero{position:relative;height:200px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.2) 0%,rgba(23,20,17,0.97) 100%)}
  .hero-content{position:relative;z-index:1;padding:32px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:48px;height:48px;border-radius:50%;border:3px solid rgba(209,171,92,0.5);margin-bottom:12px;box-shadow:0 4px 20px rgba(209,171,92,0.3)}
  .tag{color:#D1AB5C;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 8px;font-family:sans-serif;font-weight:800}
  .hero-title{color:#fff;font-size:22px;margin:0;line-height:1.15;font-weight:900}
  .hero-sub{color:rgba(255,255,255,0.7);font-size:13px;margin-top:6px;font-style:italic}
  .body-section{padding:32px}
  .body-text{color:rgba(255,255,255,0.7);font-size:15px;line-height:1.85;margin-bottom:20px}
  .info-box{background:rgba(209,171,92,0.06);border-left:4px solid #D1AB5C;border-radius:0 16px 16px 0;padding:20px 24px;margin-bottom:24px}
  .cta-wrap{text-align:center;padding:8px 0 16px}
  .cta-btn{display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:16px 40px;border-radius:50px;font-weight:900;font-size:14px;font-family:sans-serif;box-shadow:0 8px 32px rgba(209,171,92,0.4)}
  .footer{padding:24px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
  .footer-text{color:#706B61;font-size:11px;margin:0;line-height:1.6;font-family:sans-serif}
  .footer-link{color:#D1AB5C;text-decoration:none;font-weight:bold}
</style></head><body>
<div class="outer"><div class="container">
  <div class="hero" style="background-image:url('${bgImage||"https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80"}')">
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
    <div><p style="color:rgba(255,255,255,0.8);font-size:11px;font-weight:bold;margin:0">Enviado por ${senderName}</p><p style="color:rgba(255,255,255,0.35);font-size:9px;margin:2px 0 0">${senderEmail||''} · ${department?`Depto: ${department}`:'NDFM'}</p></div>
  </div>`:''}
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" style="width:32px;height:32px;border-radius:50%;margin:0 auto 10px;border:2px solid rgba(209,171,92,0.3);display:block"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong> — Casa Apostólica de Avivamiento UCDH</p>
    <p class="footer-text" style="margin-top:10px"><a href="${APP_URL}" class="footer-link">Abrir app NDFM</a></p>
    <p class="footer-text" style="margin-top:6px;font-size:9px;color:#555">Email generado automáticamente · © ${new Date().getFullYear()} UCDH</p>
  </div>
</div></div></body></html>`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { itemId, email, role, message } = await req.json();
    if (!itemId || !email || !role) return Response.json({ error: 'Missing required fields' }, { status: 400 });

    const item = await base44.entities.SharedItem.get(itemId);
    if (!item) return Response.json({ error: 'Item not found' }, { status: 404 });

    const isOwner = item.owner_email === user.email;
    const isEditor = (item.shared_with || []).some(s => s.email === user.email && s.role === 'editor');
    if (!isOwner && !isEditor) return Response.json({ error: 'No permission to share this item' }, { status: 403 });

    const sharedWith = item.shared_with || [];
    const existingIdx = sharedWith.findIndex(s => s.email === email);
    if (existingIdx >= 0) {
      sharedWith[existingIdx].role = role;
    } else {
      sharedWith.push({ email, name: '', role, invited_at: new Date().toISOString(), accepted: false });
    }
    await base44.asServiceRole.entities.SharedItem.update(itemId, { shared_with: sharedWith });

    const roleLabel = role === 'editor' ? 'Editor' : 'Visualizador';
    const html = buildNdfmEmail({
      tag: "CONTENIDO COMPARTIDO",
      title: item.title,
      subtitle: `${user.full_name || user.email} te invitó como ${roleLabel}`,
      bodyHtml: `
        <p class="body-text"><strong style="color:#D1AB5C">${user.full_name || user.email}</strong> ha compartido contenido contigo en Nación de Fe Michigan.</p>
        <div class="info-box">
          <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 12px">📄 DETALLES</p>
          <p style="color:rgba(255,255,255,0.8);font-size:15px;font-weight:bold;margin:0 0 4px">${item.title}</p>
          ${item.description ? `<p style="color:rgba(255,255,255,0.5);font-size:13px;margin:4px 0 0">${item.description}</p>` : ''}
          <p style="color:rgba(255,255,255,0.6);font-size:12px;margin:8px 0 0">Tu rol: <strong style="color:#D1AB5C">${roleLabel}</strong></p>
        </div>
        ${message ? `<p class="body-text"><em>"${message}"</em></p>` : ''}`,
      ctaText: "Abrir Contenido →",
      ctaUrl: `${APP_URL}/shared-data`,
      senderName: user.full_name || user.email,
      senderEmail: user.email,
      department: "Compartidos"
    });

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      subject: `📄 ${user.full_name || user.email} compartió "${item.title}" contigo — NDFM`,
      body: html
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});