import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://ndfmichigan.org").replace(/\/+$/, "");

function buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, footerNote }) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,'Times New Roman',serif}
  .outer{padding:24px;background:#0F0D0B}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .hero{position:relative;height:260px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.2) 0%,rgba(23,20,17,0.97) 100%)}
  .hero-content{position:relative;z-index:1;padding:40px 32px 32px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:56px;height:56px;border-radius:50%;border:3px solid rgba(209,171,92,0.5);margin-bottom:16px;box-shadow:0 4px 20px rgba(209,171,92,0.3)}
  .tag{color:#D1AB5C;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 10px 0;font-weight:800}
  .hero-title{color:#ffffff;font-size:28px;margin:0;line-height:1.15;font-weight:900}
  .hero-sub{color:rgba(255,255,255,0.7);font-size:15px;margin-top:8px;font-style:italic;line-height:1.5}
  .body-section{padding:40px 32px}
  .body-text{color:rgba(255,255,255,0.7);font-size:16px;line-height:1.85;margin-bottom:24px}
  .cta-wrap{text-align:center;padding:8px 0 16px}
  .cta-btn{display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:18px 48px;border-radius:50px;font-weight:900;font-size:15px;letter-spacing:0.5px;box-shadow:0 8px 32px rgba(209,171,92,0.4)}
  .footer{padding:28px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
  .footer-logo{width:36px;height:36px;border-radius:50%;margin:0 auto 12px;border:2px solid rgba(209,171,92,0.3)}
  .footer-text{color:#706B61;font-size:11px;margin:0;line-height:1.6}
  .footer-link{color:#D1AB5C;text-decoration:none;font-weight:bold}
</style></head><body>
<div class="outer"><div class="container">
  <div class="hero" style="background-image:url('${bgImage || "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80"}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p class="tag">${tag || "NACIÓN DE FE MICHIGAN"}</p>
      <h1 class="hero-title">${title}</h1>
      ${subtitle ? `<p class="hero-sub">${subtitle}</p>` : ''}
    </div>
  </div>
  <div class="body-section">${bodyHtml}
    <div class="cta-wrap"><a href="${ctaUrl || APP_URL}" class="cta-btn">${ctaText || "Abrir la App →"}</a></div>
  </div>
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" class="footer-logo"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong> — UCDH</p>
    ${footerNote ? `<p class="footer-text" style="margin-top:8px;font-style:italic">${footerNote}</p>` : ''}
    <p class="footer-text" style="margin-top:12px"><a href="${APP_URL}" class="footer-link">Abrir app NDFM</a></p>
  </div>
</div></div></body></html>`;
}

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const { templateType, recipientEmail } = await req.json();
  const to = recipientEmail || user.email;
  const name = user.full_name || 'Hermano(a)';

  const templates = {
    devocional: {
      tag: "DEVOCIONAL DEL DÍA",
      title: "Semillas de Fe",
      subtitle: "Un momento con el Padre cada mañana",
      bodyHtml: `<p class="body-text">Buenos días <strong>${name}</strong>,</p>
<div style="background:rgba(209,171,92,0.06);border-left:4px solid #D1AB5C;border-radius:0 16px 16px 0;padding:20px 24px;margin-bottom:24px">
  <p style="color:rgba(255,255,255,0.75);font-size:16px;font-style:italic;margin:0;line-height:1.7">"Porque yo sé los planes que tengo para ustedes —declara el Padre—, planes de bienestar y no de calamidad, para darles un futuro y una esperanza."</p>
  <span style="color:#D1AB5C;font-size:11px;font-weight:bold;margin-top:10px;letter-spacing:1.5px;display:block">— JEREMÍAS 29:11</span>
</div>
<p class="body-text">Hoy te invitamos a reflexionar sobre el propósito que el Padre tiene para tu vida. Cada día es una nueva oportunidad para crecer en fe y descubrir lo que Él ha preparado para ti.</p>`,
      ctaText: "Leer Devocional Completo →",
      ctaUrl: APP_URL + "/devocionales",
      bgImage: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80"
    },
    bienvenida: {
      tag: "BIENVENIDO A LA FAMILIA",
      title: "¡Bienvenido a NDFM!",
      subtitle: "Tu hogar espiritual te espera",
      bodyHtml: `<p class="body-text">¡Hola <strong>${name}</strong>!</p>
<p class="body-text">Nos llena de alegría que seas parte de la familia de <strong>Nación de Fe Michigan</strong>. Aquí encontrarás una comunidad que te ama, te apoya y camina contigo en tu jornada de fe.</p>
<p class="body-text">En nuestra app puedes:</p>
<p class="body-text">📖 Leer las Sagradas Escrituras<br>🙏 Compartir peticiones de oración<br>📅 Ver eventos y registrarte<br>🎓 Tomar rutas de discipulado<br>💬 Chatear con la comunidad</p>`,
      ctaText: "Explorar la App →",
      ctaUrl: APP_URL + "/virtual-tour",
      bgImage: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80"
    },
    evento: {
      tag: "PRÓXIMO EVENTO",
      title: "¡No te lo pierdas!",
      subtitle: "Un evento especial te espera este fin de semana",
      bodyHtml: `<p class="body-text">Hola <strong>${name}</strong>,</p>
<p class="body-text">Te invitamos a un evento especial de <strong>Nación de Fe Michigan</strong>. Será un tiempo de adoración, palabra y comunidad que no querrás perderte.</p>
<div style="background:rgba(209,171,92,0.08);border-radius:16px;padding:20px 24px;margin:24px 0">
  <p style="color:#D1AB5C;font-size:12px;font-weight:bold;letter-spacing:2px;margin:0 0 8px">DETALLES</p>
  <p style="color:rgba(255,255,255,0.8);font-size:14px;margin:0;line-height:2">📅 Sábado, 25 de Abril 2026<br>⏰ 7:00 PM<br>📍 Santuario Principal</p>
</div>`,
      ctaText: "Registrarme →",
      ctaUrl: APP_URL + "/calendario",
      bgImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80"
    },
    reporte: {
      tag: "REPORTE SEMANAL",
      title: "Tu Resumen de la Semana",
      subtitle: "Así fue tu semana en NDFM",
      bodyHtml: `<p class="body-text">Hola <strong>${name}</strong>,</p>
<p class="body-text">Aquí está tu resumen de actividad en Nación de Fe esta semana:</p>
<div style="display:flex;gap:12px;margin:24px 0">
  <div style="flex:1;background:rgba(209,171,92,0.08);border-radius:12px;padding:16px;text-align:center">
    <p style="color:#D1AB5C;font-size:28px;font-weight:900;margin:0">12</p>
    <p style="color:rgba(255,255,255,0.5);font-size:10px;margin:4px 0 0">Capítulos Leídos</p>
  </div>
  <div style="flex:1;background:rgba(209,171,92,0.08);border-radius:12px;padding:16px;text-align:center">
    <p style="color:#D1AB5C;font-size:28px;font-weight:900;margin:0">85</p>
    <p style="color:rgba(255,255,255,0.5);font-size:10px;margin:4px 0 0">Puntos de Fe</p>
  </div>
</div>`,
      ctaText: "Ver Mi Perfil →",
      ctaUrl: APP_URL + "/perfil",
      bgImage: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80"
    }
  };

  const tpl = templates[templateType] || templates.bienvenida;
  const html = buildNdfmEmail(tpl);

  await base44.asServiceRole.integrations.Core.SendEmail({
    to,
    subject: `[TEST] ${tpl.title} — NDFM`,
    body: html
  });

  return Response.json({ success: true, sentTo: to, template: templateType });
});