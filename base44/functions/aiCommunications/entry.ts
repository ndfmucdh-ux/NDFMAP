import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const LOGO_URL = Deno.env.get("APP_LOGO_URL") || "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || Deno.env.get("APP_URL") || "https://ndfmichigan.org").replace(/\/+$/, "");

const DEPT_IMAGES = {
  "Adoración": "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80",
  "SuperKids": "https://images.unsplash.com/photo-1587654780401-74e7ecf63929?w=1200&q=80",
  "YouthVerse": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80",
  "Matrimonios": "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=1200&q=80",
  "Voluntarios": "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1200&q=80",
  "Casas de Vida": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80",
  "Pastoral": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80",
  "Eventos": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
  "General": "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80",
};

function buildDeptEmail({ department, tag, title, subtitle, bodyHtml, ctaText, ctaUrl, senderName, senderEmail, timestamp }) {
  const bgImage = DEPT_IMAGES[department] || DEPT_IMAGES["General"];
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#0F0D0B;font-family:Georgia,'Times New Roman',serif;-webkit-text-size-adjust:100%}
  .outer{padding:24px;background:#0F0D0B}
  .container{max-width:600px;margin:0 auto;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .dept-bar{background:rgba(209,171,92,0.08);padding:14px 32px;display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(209,171,92,0.15)}
  .dept-badge{background:rgba(209,171,92,0.2);color:#D1AB5C;font-size:10px;font-weight:800;letter-spacing:2px;padding:4px 12px;border-radius:20px;text-transform:uppercase}
  .hero{position:relative;height:220px;background-size:cover;background-position:center}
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
  .sender-bar{background:rgba(255,255,255,0.03);border-top:1px solid rgba(255,255,255,0.06);padding:20px 32px;display:flex;align-items:center;gap:12px}
  .sender-avatar{width:36px;height:36px;border-radius:50%;background:rgba(209,171,92,0.15);display:flex;align-items:center;justify-content:center;color:#D1AB5C;font-size:14px;font-weight:bold}
  .sender-info{flex:1}
  .sender-name{color:rgba(255,255,255,0.8);font-size:13px;font-weight:bold;margin:0}
  .sender-detail{color:rgba(255,255,255,0.4);font-size:11px;margin:2px 0 0}
  .footer{padding:28px 32px;text-align:center;background:#0F0D0B;border-top:1px solid rgba(209,171,92,0.1)}
  .footer-logo{width:36px;height:36px;border-radius:50%;margin:0 auto 12px;border:2px solid rgba(209,171,92,0.3)}
  .footer-text{color:#706B61;font-size:11px;margin:0;line-height:1.6}
  .footer-link{color:#D1AB5C;text-decoration:none;font-weight:bold}
</style></head><body>
<div class="outer"><div class="container">
  <div class="dept-bar">
    <img src="${LOGO_URL}" alt="NDFM" style="width:28px;height:28px;border-radius:50%"/>
    <span class="dept-badge">${department || 'General'}</span>
  </div>
  <div class="hero" style="background-image:url('${bgImage}')">
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <img src="${LOGO_URL}" alt="NDFM" class="logo"/>
      <p class="tag">${tag || department || "NDFM"}</p>
      <h1 class="hero-title">${title}</h1>
      ${subtitle ? `<p class="hero-sub">${subtitle}</p>` : ''}
    </div>
  </div>
  <div class="body-section">${bodyHtml}
    ${ctaText ? `<div class="cta-wrap"><a href="${ctaUrl || APP_URL}" class="cta-btn">${ctaText}</a></div>` : ''}
  </div>
  <div class="sender-bar">
    <div class="sender-avatar">${(senderName || 'N')[0].toUpperCase()}</div>
    <div class="sender-info">
      <p class="sender-name">Enviado por ${senderName || 'NDFM'}</p>
      <p class="sender-detail">${senderEmail || ''} · ${timestamp || new Date().toLocaleString()}</p>
    </div>
  </div>
  <div class="footer">
    <img src="${LOGO_URL}" alt="NDFM" class="footer-logo"/>
    <p class="footer-text">⛪ <strong>Nación de Fe Michigan</strong> — Casa Apostólica UCDH</p>
    <p class="footer-text" style="margin-top:12px"><a href="${APP_URL}" class="footer-link">Abrir app NDFM</a></p>
    <p class="footer-text" style="margin-top:8px;font-size:9px;color:#555">© ${new Date().getFullYear()} Awaken Apostolic Network – Todos los derechos reservados</p>
  </div>
</div></div></body></html>`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!['admin', 'master_admin', 'super_admin', 'pastor', 'lider'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Leadership access required' }, { status: 403 });
    }

    const { action, department, purpose, recipients, subject, customBody, language, ctaText, ctaUrl } = await req.json();

    // Action: generate — AI generates email content
    if (action === 'generate') {
      const prompt = `Eres "Hermana Elena", la asistente virtual de comunicaciones de la iglesia UCDH Nación de Fe Michigan. 
Genera un email profesional y pastoral en ${language || 'español'} para el departamento "${department || 'General'}".
Propósito: ${purpose || 'Comunicación general'}
Instrucciones: Usa tono cálido, pastoral, bíblico y profesional. Incluye un versículo relevante. Sé conciso pero impactante.
Responde SOLO en JSON con este formato exacto:
{"subject":"...","title":"...","subtitle":"...","bodyHtml":"<p class=\\"body-text\\">...</p>","ctaText":"...","verse":"...","verseRef":"..."}`;

      const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            subject: { type: "string" },
            title: { type: "string" },
            subtitle: { type: "string" },
            bodyHtml: { type: "string" },
            ctaText: { type: "string" },
            verse: { type: "string" },
            verseRef: { type: "string" }
          }
        }
      });

      return Response.json({ success: true, generated: result });
    }

    // Action: send — send email and log it
    if (action === 'send') {
      const timestamp = new Date().toISOString();
      const recipientList = Array.isArray(recipients) ? recipients : [recipients];

      const html = buildDeptEmail({
        department: department || 'General',
        tag: department,
        title: subject || 'Comunicación NDFM',
        subtitle: '',
        bodyHtml: customBody || '<p class="body-text">Mensaje de Nación de Fe Michigan</p>',
        ctaText: ctaText || 'Abrir la App →',
        ctaUrl: ctaUrl || APP_URL,
        senderName: user.full_name || user.email,
        senderEmail: user.email,
        timestamp: new Date().toLocaleString('es-US', { timeZone: 'America/Detroit' })
      });

      const results = [];
      for (const to of recipientList) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to,
            subject: `${department ? `[${department}] ` : ''}${subject}`,
            body: html,
            from_name: `NDFM ${department || ''}`
          });
          results.push({ to, status: 'sent' });
        } catch (e) {
          results.push({ to, status: 'failed', error: e.message });
        }
      }

      // Log the email
      await base44.asServiceRole.entities.EmailLog.create({
        department: department || 'General',
        sender_email: user.email,
        sender_name: user.full_name || user.email,
        recipient_emails: recipientList.join(', '),
        subject: subject || 'Sin asunto',
        status: results.every(r => r.status === 'sent') ? 'sent' : 'failed',
        sent_at: timestamp,
        type: 'manual',
        ai_generated: false,
        body_preview: (customBody || '').substring(0, 200),
        campus_id: user.campus_id || ''
      });

      return Response.json({ success: true, results });
    }

    // Action: ai_send — AI generates + sends
    if (action === 'ai_send') {
      const timestamp = new Date().toISOString();
      const recipientList = Array.isArray(recipients) ? recipients : [recipients];

      const aiPrompt = `Eres "Hermana Elena", asistente de comunicaciones de UCDH.
Genera el contenido HTML para un email pastoral en ${language || 'español'}.
Departamento: ${department || 'General'}
Propósito: ${purpose}
Devuelve JSON: {"subject":"...","bodyHtml":"<p class=\\"body-text\\">contenido</p>","ctaText":"..."}`;

      const aiResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: aiPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            subject: { type: "string" },
            bodyHtml: { type: "string" },
            ctaText: { type: "string" }
          }
        }
      });

      const html = buildDeptEmail({
        department: department || 'General',
        tag: department,
        title: aiResult.subject,
        bodyHtml: aiResult.bodyHtml,
        ctaText: aiResult.ctaText || 'Abrir la App →',
        ctaUrl: APP_URL,
        senderName: user.full_name || user.email,
        senderEmail: user.email,
        timestamp: new Date().toLocaleString('es-US', { timeZone: 'America/Detroit' })
      });

      for (const to of recipientList) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to,
          subject: `[${department || 'NDFM'}] ${aiResult.subject}`,
          body: html,
          from_name: `NDFM ${department || ''}`
        });
      }

      await base44.asServiceRole.entities.EmailLog.create({
        department: department || 'General',
        sender_email: user.email,
        sender_name: user.full_name || user.email,
        recipient_emails: recipientList.join(', '),
        subject: aiResult.subject,
        status: 'sent',
        sent_at: timestamp,
        type: 'ai',
        ai_generated: true,
        body_preview: (aiResult.bodyHtml || '').replace(/<[^>]+>/g, '').substring(0, 200),
        campus_id: user.campus_id || ''
      });

      return Response.json({ success: true, subject: aiResult.subject, recipientCount: recipientList.length });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});