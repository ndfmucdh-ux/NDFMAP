import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://ndfmichigan.org").replace(/\/+$/, "");
const APP_STORE_URL = "https://apps.apple.com/app/id6826123204";

function buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, department, senderName, footerNote }) {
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
  .body-text{color:rgba(255,255,255,0.7);font-size:16px;line-height:1.85;margin-bottom:24px}
  .info-box{background:rgba(209,171,92,0.06);border-left:4px solid #D1AB5C;border-radius:0 16px 16px 0;padding:20px 24px;margin-bottom:24px}
  .cta-wrap{text-align:center;padding:8px 0 16px}
  .cta-btn{display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:18px 48px;border-radius:50px;font-weight:900;font-size:15px;font-family:'DM Sans',Helvetica,Arial,sans-serif;letter-spacing:0.5px;box-shadow:0 8px 32px rgba(209,171,92,0.4)}
  .fallback{color:#706B61;font-size:10px;margin-top:16px;text-align:center;font-family:'DM Sans',Helvetica,Arial,sans-serif}
  .fallback a{color:#D1AB5C}
  .footer{padding:28px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
  .footer-text{color:#706B61;font-size:11px;margin:0;line-height:1.6;font-family:'DM Sans',Helvetica,Arial,sans-serif}
  .footer-link{color:#D1AB5C;text-decoration:none;font-weight:bold}
</style></head><body>
<div class="outer"><div class="container">
  <div class="hero" style="background-image:url('${bgImage||"https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80"}')">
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
    ${ctaText?`<div class="cta-wrap"><a href="${ctaUrl||APP_URL}" class="cta-btn">${ctaText}</a></div>
    <p class="fallback">Si el botón no funciona: <a href="${ctaUrl||APP_URL}">${ctaUrl||APP_URL}</a></p>`:''}
  </div>
  ${senderName?`<div style="background:rgba(255,255,255,0.03);border-top:1px solid rgba(255,255,255,0.06);padding:18px 32px;display:flex;align-items:center;gap:12px">
    <div style="width:32px;height:32px;border-radius:50%;background:rgba(209,171,92,0.15);display:flex;align-items:center;justify-content:center;color:#D1AB5C;font-size:13px;font-weight:bold">${(senderName||'N')[0].toUpperCase()}</div>
    <div><p style="color:rgba(255,255,255,0.8);font-size:12px;font-weight:bold;margin:0">Enviado por ${senderName}</p><p style="color:rgba(255,255,255,0.35);font-size:10px;margin:2px 0 0">${department?`Depto: ${department}`:'NDFM'}</p></div>
  </div>`:''}
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" style="width:36px;height:36px;border-radius:50%;margin:0 auto 12px;border:2px solid rgba(209,171,92,0.3);display:block"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong> — Awaken Apostolic Network</p>
    ${department?`<p class="footer-text" style="margin-top:4px;color:#D1AB5C;font-weight:bold">${department}</p>`:''}
    ${footerNote?`<p class="footer-text" style="margin-top:8px;font-style:italic">${footerNote}</p>`:''}
    <p class="footer-text" style="margin-top:12px"><a href="${APP_URL}?open_app=1" class="footer-link">Abrir en App NDFM</a> · <a href="${APP_STORE_URL}" class="footer-link">App Store</a></p>
    <p class="footer-text" style="margin-top:8px;font-size:9px;color:#555">Email generado automáticamente · © ${new Date().getFullYear()} Awaken Apostolic Network – Todos los derechos reservados</p>
  </div>
</div></div></body></html>`;
}

// Delay helper to prevent email rate-limiting
function delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { event, data } = body;

    const expectedSecret = Deno.env.get("AUTOMATION_SHARED_SECRET") || "";
    const hasSecret = Boolean(expectedSecret) && (body.automation_token === expectedSecret || req.headers.get("x-automation-secret") === expectedSecret);
    const hasInternalTrigger = Boolean(req.headers.get("x-base44-automation-id") || req.headers.get("x-base44-webhook-id"));
    const isAuth = await base44.auth.isAuthenticated().catch(() => false);
    if (isAuth) {
      const caller = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(caller?.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!hasSecret && !hasInternalTrigger) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!data || !data.title) {
      return Response.json({ message: 'No sermon data' }, { status: 200 });
    }

    const sermon = data;
    const subscribers = await base44.asServiceRole.entities.NewsletterSubscription.filter({ active: true });
    
    if (subscribers.length === 0) {
      return Response.json({ message: 'No active subscribers' }, { status: 200 });
    }

    // Determine category
    const category = (sermon.category || '').toLowerCase();
    const isEscuela = category.includes('escuela') || (sermon.series || '').toLowerCase().includes('escuela');
    const isDevocional = category.includes('devocional');
    const isSermon = !isEscuela && !isDevocional;

    const relevantSubs = subscribers.filter(sub => {
      const cats = sub.categories || [];
      if (isEscuela && cats.includes('escuelas')) return true;
      if (isDevocional && cats.includes('devocionales')) return true;
      if (isSermon && cats.includes('sermones')) return true;
      return false;
    });

    if (relevantSubs.length === 0) {
      return Response.json({ message: 'No matching subscribers for this category' }, { status: 200 });
    }

    const sermonUrl = `${APP_URL}/sermon?id=${sermon.id || ''}&open_app=1`;

    const emailHtml = buildNdfmEmail({
      tag: "NUEVO MENSAJE",
      title: sermon.title,
      subtitle: `Por ${sermon.speaker || 'NDFM'}${sermon.date ? ' · ' + sermon.date : ''}`,
      bgImage: sermon.thumbnail || "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80",
      bodyHtml: `
        <p class="body-text">Se ha publicado un nuevo mensaje en <strong style="color:#D1AB5C">Nación de Fe Michigan</strong>.</p>
        ${sermon.thumbnail ? `<img src="${sermon.thumbnail}" alt="" style="width:100%;border-radius:16px;margin-bottom:24px;border:1px solid rgba(255,255,255,0.08)"/>` : ''}
        <div class="info-box">
          <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 12px">📖 DETALLES DEL MENSAJE</p>
          <p style="color:rgba(255,255,255,0.8);font-size:16px;font-weight:bold;margin:0 0 4px">${sermon.title}</p>
          <p style="color:#D1AB5C;font-size:13px;margin:0">🗣 ${sermon.speaker || 'NDFM'}${sermon.series ? ` · Serie: ${sermon.series}` : ''}</p>
          ${sermon.ai_summary ? `<p style="color:rgba(255,255,255,0.6);font-size:14px;margin:12px 0 0;line-height:1.7;font-style:italic">${sermon.ai_summary.substring(0, 400)}...</p>` : ''}
        </div>
        <p class="body-text">¡No te lo pierdas! Este mensaje tiene palabra fresca para tu vida.</p>`,
      ctaText: "Ver Mensaje Completo →",
      ctaUrl: sermonUrl,
      department: "Predicaciones",
      senderName: sermon.speaker || "Equipo Pastoral",
      footerNote: "Recibiste este email porque estás suscrito al newsletter de NDFM."
    });

    let sent = 0;
    let failed = 0;

    // Send in batches of 5 with 500ms delay between batches to avoid rate limiting
    for (let i = 0; i < relevantSubs.length; i += 5) {
      const batch = relevantSubs.slice(i, i + 5);
      const batchPromises = batch.map(sub =>
        base44.asServiceRole.integrations.Core.SendEmail({
          to: sub.email,
          from_name: 'NDFM — Nación de Fe',
          subject: `📖 Nuevo Mensaje: ${sermon.title}`,
          body: emailHtml
        }).then(() => { sent++; })
          .catch(e => { failed++; console.error(`[notifyNewSermon] Failed: ${sub.email} — ${e.message}`); })
      );
      await Promise.all(batchPromises);
      // Rate-limit delay between batches (skip delay after last batch)
      if (i + 5 < relevantSubs.length) await delay(500);
    }

    console.log(`[notifyNewSermon] Sent: ${sent}, Failed: ${failed}, Total: ${relevantSubs.length}`);
    return Response.json({ message: `Sent to ${sent} of ${relevantSubs.length} subscribers`, failed });
  } catch (error) {
    console.error('[notifyNewSermon] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});