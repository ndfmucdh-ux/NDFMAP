// ═══════════════════════════════════════════════════════════════════
// NDFM Global Email Template — Standard for ALL emails across the app
// ═══════════════════════════════════════════════════════════════════
// Features:
// - Black elegant background (#0F0D0B / #171411)
// - Church logo in hero + footer
// - Sender name & department details
// - "Auto-generated" footer stamp
// - Gold accent (#D1AB5C) branding throughout
// - Responsive design
//
// Usage: buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl,
//        bgImage, footerNote, department, senderName, senderEmail })
// ═══════════════════════════════════════════════════════════════════

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = "https://ndfmichigan.org";
const APP_STORE_URL = "https://apps.apple.com/app/id6826123204";

export function buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, footerNote, department, senderName, senderEmail }) {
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
  .info-box{background:rgba(209,171,92,0.06);border-left:4px solid #D1AB5C;border-radius:0 16px 16px 0;padding:20px 24px;margin-bottom:24px}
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
  <div class="hero" style="background-image:url('${bgImage || "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80"}')">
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
    ${ctaText ? `<div class="cta-wrap">
      <a href="${ctaUrl || APP_URL}" class="cta-btn">${ctaText}</a>
    </div>
    <p class="fallback">Si el botón no funciona: <a href="${ctaUrl || APP_URL}">${ctaUrl || APP_URL}</a></p>` : ''}
  </div>
  ${senderName ? `<div style="background:rgba(255,255,255,0.03);border-top:1px solid rgba(255,255,255,0.06);padding:18px 32px;display:flex;align-items:center;gap:12px">
    <div style="width:32px;height:32px;border-radius:50%;background:rgba(209,171,92,0.15);display:flex;align-items:center;justify-content:center;color:#D1AB5C;font-size:13px;font-weight:bold">${(senderName || 'N')[0].toUpperCase()}</div>
    <div>
      <p style="color:rgba(255,255,255,0.8);font-size:12px;font-weight:bold;margin:0">Enviado por ${senderName}</p>
      <p style="color:rgba(255,255,255,0.35);font-size:10px;margin:2px 0 0">${senderEmail || ''} · ${department ? `Depto: ${department}` : 'NDFM'}</p>
    </div>
  </div>` : ''}
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" class="footer-logo"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong> — Casa Apostólica de Avivamiento · Awaken Apostolic Network</p>
    ${department ? `<p class="footer-text" style="margin-top:4px;color:#D1AB5C;font-weight:bold">${department}</p>` : ''}
    ${footerNote ? `<p class="footer-text" style="margin-top:8px;font-style:italic">${footerNote}</p>` : ''}
    <p class="footer-text" style="margin-top:12px">
      <a href="${APP_URL}?open_app=1" class="footer-link">ndfmichigan.org</a> &middot; <a href="ndfm://home" class="footer-link">Abrir App NDFM</a> &middot; <a href="${APP_STORE_URL}" class="footer-link">App Store</a>
    </p>
    <p class="footer-text" style="margin-top:8px;font-size:9px;color:#555">Este email fue generado automáticamente · © ${new Date().getFullYear()} Awaken Apostolic Network – Todos los derechos reservados</p>
  </div>
</div>
</div>
</body></html>`;
}

export { LOGO_URL, APP_URL };