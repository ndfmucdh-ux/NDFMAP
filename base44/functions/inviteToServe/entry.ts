import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://ndfmichigan.org").replace(/\/+$/, "");

const MINISTRY_NEEDS = [
  { name: "Equipo de Adoración", desc: "Músicos, cantantes y técnicos de sonido", icon: "🎵", talents: ["Musical", "A/V"], url: "/ministerios-hub" },
  { name: "Media y Producción", desc: "Fotografía, video, diseño y redes sociales", icon: "📸", talents: ["Media", "A/V", "Artes Creativas"], url: "/ministerios-hub" },
  { name: "SuperKids", desc: "Maestros y asistentes para niños", icon: "👶", talents: ["Niños", "Enseñanza"], url: "/superkids" },
  { name: "YouthVerse", desc: "Líderes y mentores de jóvenes", icon: "🧑‍🤝‍🧑", talents: ["Jóvenes", "Enseñanza"], url: "/youthverse" },
  { name: "Equipo de Bienvenida", desc: "Recepción, ujieres y hospitalidad", icon: "🤝", talents: ["Logística"], url: "/voluntarios" },
  { name: "Equipo de Oración", desc: "Intercesores y consejeros de oración", icon: "🙏", talents: ["Intercesión"], url: "/oracion" },
  { name: "Tecnología", desc: "Web, apps, streaming y soporte técnico", icon: "💻", talents: ["Tecnología"], url: "/ministerios-hub" },
  { name: "Cocina y Eventos", desc: "Preparación de alimentos y organización", icon: "🍳", talents: ["Cocina", "Logística"], url: "/voluntarios" },
];

function buildEmail({ userName, departments }) {
  let deptCards = '';
  departments.forEach(d => {
    deptCards += `<div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px;margin-bottom:12px">
      <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
        <td style="width:48px;vertical-align:top"><div style="width:44px;height:44px;background:rgba(209,171,92,0.15);border-radius:12px;text-align:center;line-height:44px;font-size:22px">${d.icon}</div></td>
        <td style="padding-left:14px">
          <p style="color:#ffffff;font-size:16px;font-weight:bold;margin:0 0 4px">${d.name}</p>
          <p style="color:rgba(255,255,255,0.5);font-size:12px;margin:0;line-height:1.5;font-family:sans-serif">${d.desc}</p>
          <a href="${APP_URL}${d.url}" style="display:inline-block;color:#D1AB5C;font-size:11px;font-weight:bold;text-decoration:none;margin-top:8px;font-family:sans-serif">Explorar departamento →</a>
        </td>
      </tr></table>
    </div>`;
  });

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,serif}
  .outer{padding:24px;background:#0F0D0B}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .hero{position:relative;height:240px;background-size:cover;background-position:center}
  .hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0.2) 0%,rgba(23,20,17,0.97) 100%)}
  .hero-content{position:relative;z-index:1;padding:40px 32px 32px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}
  .logo{width:56px;height:56px;border-radius:50%;border:3px solid rgba(209,171,92,0.5);margin-bottom:16px;box-shadow:0 4px 20px rgba(209,171,92,0.3)}
</style></head><body>
<div class="outer"><div class="container">
  <div class="hero" style="background-image:url('https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1200&q=80')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p style="color:#D1AB5C;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 10px 0;font-family:sans-serif;font-weight:800">INVITACIÓN A SERVIR</p>
      <h1 style="color:#ffffff;font-size:26px;margin:0;line-height:1.15;font-weight:900">¡${userName}, Te Necesitamos!</h1>
      <p style="color:rgba(255,255,255,0.7);font-size:14px;margin-top:8px;font-style:italic">Basado en tus dones, estos ministerios necesitan de ti</p>
    </div>
  </div>
  <div style="padding:40px 32px">
    <p style="color:rgba(255,255,255,0.7);font-size:16px;line-height:1.8;margin:0 0 24px">
      En Nación de Fe Michigan creemos que <strong style="color:#D1AB5C">cada persona tiene un don único</strong> que puede transformar vidas. Después de ver tu perfil, hemos identificado departamentos donde tus talentos pueden hacer una gran diferencia.
    </p>
    <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 16px">🔥 DEPARTAMENTOS SUGERIDOS PARA TI</p>
    ${deptCards}
    <div style="text-align:center;padding:16px 0">
      <a href="${APP_URL}/directorio-talentos" style="display:inline-block;background:linear-gradient(135deg,#D1AB5C,#F5E0AD);color:#171411;text-decoration:none;padding:18px 48px;border-radius:50px;font-weight:900;font-size:15px;font-family:sans-serif;box-shadow:0 8px 32px rgba(209,171,92,0.4)">Registrar Mis Talentos →</a>
    </div>
    <p style="color:rgba(255,255,255,0.5);font-size:13px;text-align:center;margin-top:20px;line-height:1.7">
      <em>"Cada uno ponga al servicio de los demás el don que haya recibido."</em><br/>
      <span style="color:#D1AB5C;font-size:11px;font-weight:bold">— 1 Pedro 4:10</span>
    </p>
  </div>
  <div style="padding:24px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)">
    <img src="${LOGO_URL}" alt="NDFM" style="width:36px;height:36px;border-radius:50%;margin:0 auto 12px;border:2px solid rgba(209,171,92,0.3);display:block"/>
    <p style="color:#706B61;font-size:11px;margin:0;font-family:sans-serif">⛪ Nación de Fe Michigan — Awaken Apostolic Network</p>
    <p style="color:#706B61;font-size:11px;margin-top:8px;font-family:sans-serif"><a href="${APP_URL}" style="color:#D1AB5C;text-decoration:none;font-weight:bold">Abrir app NDFM</a></p>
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
    const existingTalents = await base44.asServiceRole.entities.TalentoUsuario.list('-created_date', 500);
    const talentEmails = new Set(existingTalents.map(t => t.user_email));
    
    let sent = 0;
    
    for (const user of users) {
      // Skip users who already registered their talents
      if (talentEmails.has(user.email)) continue;
      
      // Calculate how long user has been a member (at least 2 weeks)
      const createdDate = new Date(user.created_date);
      const daysSinceJoin = Math.floor((Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceJoin < 14) continue;
      
      // Select random 3-4 departments to suggest
      const shuffled = [...MINISTRY_NEEDS].sort(() => Math.random() - 0.5);
      const suggested = shuffled.slice(0, Math.min(4, shuffled.length));
      
      const emailBody = buildEmail({
        userName: user.full_name?.split(' ')[0] || 'Hermano/a',
        departments: suggested
      });
      
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject: `🔥 ${user.full_name?.split(' ')[0] || 'Amado/a'}, tus dones pueden transformar vidas — ¡Te necesitamos!`,
        body: emailBody
      }).catch(e => console.error("Email error:", e));
      
      sent++;
    }
    
    return Response.json({ success: true, invited: sent });
  } catch (error) {
    console.error("Error en inviteToServe:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});