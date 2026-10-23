import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const APP_URL = (Deno.env.get("PUBLIC_APP_URL") || "https://base44.app").replace(/\/+$/, "");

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
    for (const text of chunks) { try { const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }) }); const result = await response.json(); if (!result.ok) { success = false; error = result.description || 'Telegram API error'; break; } } catch (cause) { success = false; error = cause.message; break; } await new Promise(resolve => setTimeout(resolve, 180)); }
    results.push({ chat_id: chatId, success, error });
  }
  return results;
}

function buildNdfmEmail({ tag, title, subtitle, bodyHtml, ctaText, ctaUrl, bgImage, department, senderName, footerNote }) {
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
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    // Only allow trigger invocations or admins
    const isTrigger = !!event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (!data || !data.formulario_id) {
      return Response.json({ skipped: true, reason: "No form response data" });
    }

    const forms = await base44.asServiceRole.entities.Formulario.filter({ id: data.formulario_id });
    const form = forms[0];
    if (!form) return Response.json({ skipped: true, reason: "Form not found" });

    const results = [];
    const dateStr = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });

    // Rule 1: Send confirmation email to submitter
    if (data.user_email) {
      try {
        const html = buildNdfmEmail({
          tag: "FORMULARIO RECIBIDO",
          title: `¡Gracias, ${data.user_name || 'hermano/a'}!`,
          subtitle: `Tu formulario "${form.title}" fue recibido`,
          bodyHtml: `
            <p class="body-text">Hemos recibido tu formulario <strong style="color:#D1AB5C">"${form.title}"</strong> correctamente.</p>
            <div class="info-box">
              <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 12px">📋 DETALLES</p>
              <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:0;line-height:1.8">
                Categoría: ${form.category}<br>
                Fecha: ${dateStr}
              </p>
            </div>
            <p class="body-text">Nuestro equipo lo revisará y se pondrá en contacto contigo pronto.</p>`,
          ctaText: "Volver a la App →",
          ctaUrl: APP_URL,
          department: form.category || "Formularios",
          senderName: "Equipo NDFM"
        });

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: data.user_email,
          subject: `✅ Formulario recibido: ${form.title} — NDFM`,
          body: html
        });
        results.push("confirmation_email_sent");
      } catch (e) {
        results.push("confirmation_email_failed: " + e.message);
      }
    }

    // Rule 2: Notify admin / form owner
    if (form.notify_email) {
      try {
        const fileLabels = new Set((form.fields || []).filter((f) => f.type === "file").map((f) => f.label));
        const dataRows = Object.entries(data.data || {}).map(([k, raw]) => [k, fileLabels.has(k) && raw ? "Archivo adjunto (ver en el panel)" : raw]).map(([k, v]) =>
          `<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
            <span style="color:rgba(255,255,255,0.5);font-size:13px;font-family:sans-serif">${k}</span>
            <span style="color:rgba(255,255,255,0.8);font-size:13px;font-family:sans-serif;font-weight:bold">${v}</span>
          </div>`
        ).join("");

        const html = buildNdfmEmail({
          tag: "NUEVA RESPUESTA",
          title: `Formulario: ${form.title}`,
          subtitle: `De: ${data.user_name || data.user_email}`,
          bodyHtml: `
            <p class="body-text">Se ha recibido una nueva respuesta en el formulario <strong style="color:#D1AB5C">"${form.title}"</strong>.</p>
            <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px 24px;margin-bottom:24px">
              <p style="color:#D1AB5C;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-family:sans-serif;font-weight:bold;margin:0 0 12px">RESPUESTAS</p>
              ${dataRows}
            </div>`,
          ctaText: "Revisar en AdminCentro →",
          ctaUrl: `${APP_URL}/admin/centro`,
          department: form.category || "Formularios",
          senderName: "Sistema de Formularios"
        });

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: form.notify_email,
          subject: `📋 Nueva respuesta: ${form.title} — NDFM`,
          body: html
        });
        results.push("admin_notification_sent");
      } catch (e) {
        results.push("admin_notification_failed: " + e.message);
      }
    }

    // Rule 3: Create notification for admins
    try {
      await base44.asServiceRole.entities.Notificacion.create({
        title: `Nuevo formulario: ${form.title}`,
        message: `${data.user_name || data.user_email} envió una respuesta`,
        date: new Date().toISOString(),
        type: "sistema",
        read: false
      });
      results.push("notification_created");
    } catch (e) {
      results.push("notification_failed: " + e.message);
    }

    // Rule 4: Membership data capture
    if (form.category === "Membresía" && data.data) {
      try {
        const d = data.data;
        const name = d["Nombre completo"] || d["Nombre"] || data.user_name || "";
        if (name) results.push("membership_data_captured: " + name);
      } catch (e) {
        results.push("membership_processing_failed: " + e.message);
      }
    }

    // Rule 5: Telegram notification
    try {
      const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
      const chatIds = (Deno.env.get("TELEGRAM_CHAT_ID") || "").split(',').map(value => value.trim()).filter(Boolean);
      if (token && chatIds.length) {
        const msg = `📋 <b>Nuevo Formulario</b>\n\n📝 ${form.title}\n👤 ${data.user_name || data.user_email}\n📂 ${form.category}`;
        const delivery = await sendTelegramNotice(token, chatIds, msg);
        results.push(`telegram_channels:${delivery.filter(item => item.success).length}/${delivery.length}`);
      }
    } catch (e) {
      results.push("telegram_failed: " + e.message);
    }

    return Response.json({ success: true, actions: results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});