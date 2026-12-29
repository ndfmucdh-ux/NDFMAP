import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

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
  .tag{color:#D1AB5C;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 10px 0;font-family:sans-serif;font-weight:800}
  .hero-title{color:#ffffff;font-size:28px;margin:0;line-height:1.15;font-weight:900}
  .hero-sub{color:rgba(255,255,255,0.7);font-size:15px;margin-top:8px;font-style:italic}
  .body-section{padding:40px 32px}
  .card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px;margin-bottom:16px}
  .card-tag{color:#D1AB5C;font-size:9px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin-bottom:8px}
  .card-title{color:#ffffff;font-size:18px;font-weight:bold;margin:0 0 8px;line-height:1.3}
  .card-desc{color:rgba(255,255,255,0.5);font-size:13px;line-height:1.6;margin:0}
  .card-link{display:inline-block;color:#D1AB5C;font-size:12px;font-weight:bold;text-decoration:none;margin-top:10px;font-family:sans-serif}
  .cta-wrap{text-align:center;padding:8px 0 16px}
  .cta-btn{display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:18px 48px;border-radius:50px;font-weight:900;font-size:15px;font-family:sans-serif;box-shadow:0 8px 32px rgba(209,171,92,0.4)}
  .footer{padding:28px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
  .footer-text{color:#706B61;font-size:11px;margin:4px 0;font-family:sans-serif}
  .footer-link{color:#D1AB5C;text-decoration:none;font-weight:bold}
</style></head><body>
<div class="outer"><div class="container">
  <div class="hero" style="background-image:url('${bgImage}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p class="tag">${tag}</p>
      <h1 class="hero-title">${title}</h1>
      ${subtitle ? `<p class="hero-sub">${subtitle}</p>` : ''}
    </div>
  </div>
  <div class="body-section">${bodyHtml}
    <div class="cta-wrap"><a href="${ctaUrl}" class="cta-btn">${ctaText}</a></div>
  </div>
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" style="width:36px;height:36px;border-radius:50%;margin:0 auto 12px;border:2px solid rgba(209,171,92,0.3);display:block"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong></p>
    ${footerNote ? `<p class="footer-text" style="font-style:italic">${footerNote}</p>` : ''}
    <p class="footer-text"><a href="${APP_URL}" class="footer-link">Abrir app NDFM</a></p>
  </div>
</div></div></body></html>`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const args = body.args || body;
    const isScheduledAutomation = Boolean(Deno.env.get("AUTOMATION_SHARED_SECRET")) && args.automation_token === Deno.env.get("AUTOMATION_SHARED_SECRET");

    // Security: Allow admin roles or explicitly configured scheduled automation calls only.
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      const caller = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(caller?.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!isScheduledAutomation) {
      return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
    }

    // Get all users
    const users = await base44.asServiceRole.entities.User.list('-created_date', 500);
    const allDevocionales = await base44.asServiceRole.entities.Devocional.filter({ published: true }, '-created_date', 20);
    const allPlanes = await base44.asServiceRole.entities.PlanLectura.list('-created_date', 20);
    const allRutas = await base44.asServiceRole.entities.RutaAprendizaje.list('-created_date', 20);
    
    let sent = 0;
    
    for (const user of users) {
      // Get user's reading history
      const [favDevos, planProgress, rutaProgress, quizzes] = await Promise.all([
        base44.asServiceRole.entities.DevocionalFavorito.filter({ user_email: user.email }),
        base44.asServiceRole.entities.PlanLecturaProgreso.filter({ user_email: user.email }),
        base44.asServiceRole.entities.RutaProgreso.filter({ user_email: user.email }),
        base44.asServiceRole.entities.CasaQuizResponse.filter({ user_email: user.email }),
      ]);
      
      const readDevoIds = new Set(favDevos.map(f => f.devocional_id));
      const joinedPlanIds = new Set(planProgress.map(p => p.plan_id));
      const joinedRutaIds = new Set(rutaProgress.map(p => p.ruta_id));
      
      // Find categories user reads most
      const catCounts = {};
      favDevos.forEach(f => {
        const devo = allDevocionales.find(d => d.id === f.devocional_id);
        if (devo?.categoria) catCounts[devo.categoria] = (catCounts[devo.categoria] || 0) + 1;
      });
      const topCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).map(e => e[0]);
      
      // Recommend unread devocionales in user's favorite categories
      let recommendedDevos = allDevocionales
        .filter(d => !readDevoIds.has(d.id))
        .sort((a, b) => {
          const aCat = topCats.indexOf(a.categoria);
          const bCat = topCats.indexOf(b.categoria);
          return (aCat === -1 ? 99 : aCat) - (bCat === -1 ? 99 : bCat);
        })
        .slice(0, 3);
      
      // Recommend plans user hasn't joined
      const recommendedPlans = allPlanes.filter(p => !joinedPlanIds.has(p.id)).slice(0, 2);
      
      // Recommend rutas user hasn't started
      const recommendedRutas = allRutas.filter(r => !joinedRutaIds.has(r.id)).slice(0, 2);
      
      // Determine user level
      const points = user.points || 0;
      const level = points >= 1000 ? "Fruto 🍇" : points >= 600 ? "Árbol 🌳" : points >= 300 ? "Brote 🌾" : points >= 100 ? "Raíz 🌿" : "Semilla 🌱";
      
      if (recommendedDevos.length === 0 && recommendedPlans.length === 0) continue;
      
      // Build personalized email
      let cardsHtml = '';
      
      if (recommendedDevos.length > 0) {
        cardsHtml += `<p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 12px">📖 DEVOCIONALES PARA TI</p>`;
        recommendedDevos.forEach(d => {
          cardsHtml += `<div class="card">
            <p class="card-tag">${d.categoria || 'General'}</p>
            <p class="card-title">${d.title}</p>
            <p class="card-desc">${(d.reflexion || '').substring(0, 120)}...</p>
            <a href="${APP_URL}/devocionales?id=${d.id}" class="card-link">Leer devocional →</a>
          </div>`;
        });
      }
      
      if (recommendedPlans.length > 0) {
        cardsHtml += `<p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:24px 0 12px">📚 PLANES DE LECTURA SUGERIDOS</p>`;
        recommendedPlans.forEach(p => {
          cardsHtml += `<div class="card">
            <p class="card-tag">${p.category || 'Sagradas Escrituras'} · ${p.duration_days} días</p>
            <p class="card-title">${p.title}</p>
            <p class="card-desc">${(p.description || '').substring(0, 100)}...</p>
            <a href="${APP_URL}/planes-lectura" class="card-link">Comenzar plan →</a>
          </div>`;
        });
      }
      
      if (recommendedRutas.length > 0) {
        cardsHtml += `<p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:24px 0 12px">🗺️ RUTAS DE APRENDIZAJE</p>`;
        recommendedRutas.forEach(r => {
          cardsHtml += `<div class="card">
            <p class="card-title">${r.title}</p>
            <p class="card-desc">${(r.description || '').substring(0, 100)}...</p>
            <a href="${APP_URL}/rutas" class="card-link">Explorar ruta →</a>
          </div>`;
        });
      }
      
      // Level progress
      cardsHtml += `<div style="background:rgba(209,171,92,0.08);border:1px solid rgba(209,171,92,0.2);border-radius:16px;padding:20px;margin-top:24px;text-align:center">
        <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 8px">TU NIVEL ESPIRITUAL</p>
        <p style="color:#ffffff;font-size:28px;font-weight:900;margin:0">${level}</p>
        <p style="color:rgba(255,255,255,0.5);font-size:12px;margin-top:6px;font-family:sans-serif">${points} Puntos de Fe · ${quizzes.length} Quizzes · ${favDevos.length} Devocionales</p>
      </div>`;
      
      const emailHtml = buildNdfmEmail({
        tag: "TU RESUMEN SEMANAL",
        title: `¡Hola, ${user.full_name?.split(' ')[0] || 'Amado/a'}!`,
        subtitle: "Contenido personalizado basado en tu camino de fe",
        bgImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80",
        bodyHtml: cardsHtml,
        ctaText: "Abrir Mi App →",
        ctaUrl: APP_URL,
        footerNote: "Este resumen se genera cada semana basado en tu actividad."
      });
      
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject: `📬 Tu resumen semanal de fe — ${level}`,
        body: emailHtml
      }).catch(e => console.error("Email error for", user.email, e));
      
      sent++;
    }
    
    return Response.json({ success: true, sent });
  } catch (error) {
    console.error("Error en weeklyRecommendations:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});