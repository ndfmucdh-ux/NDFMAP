import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();
    
    if (!data || !data.formulario_id) {
      return Response.json({ skipped: true, reason: "No form response data" });
    }

    // Get the form definition
    const forms = await base44.asServiceRole.entities.Formulario.filter({ id: data.formulario_id });
    const form = forms[0];
    if (!form) return Response.json({ skipped: true, reason: "Form not found" });

    const results = [];

    // Rule 1: Send confirmation email to submitter
    if (data.user_email) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: data.user_email,
          subject: `Formulario recibido: ${form.title}`,
          body: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;">
            <div style="text-align:center;margin-bottom:24px;">
              <h1 style="color:#D1AB5C;font-size:24px;">Nación de Fe Michigan</h1>
            </div>
            <h2 style="color:#333;">¡Gracias, ${data.user_name || "hermano/a"}!</h2>
            <p style="color:#666;font-size:15px;line-height:1.6;">Hemos recibido tu formulario <strong>"${form.title}"</strong> correctamente.</p>
            <p style="color:#666;font-size:15px;line-height:1.6;">Nuestro equipo lo revisará y se pondrá en contacto contigo pronto.</p>
            <div style="background:#f8f4eb;border-radius:12px;padding:16px;margin:20px 0;">
              <p style="color:#999;font-size:12px;margin:0;">Categoría: ${form.category}</p>
              <p style="color:#999;font-size:12px;margin:4px 0 0;">Fecha: ${new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}</p>
            </div>
            <p style="color:#999;font-size:12px;text-align:center;">— Equipo NDFM</p>
          </div>`
        });
        results.push("confirmation_email_sent");
      } catch (e) {
        results.push("confirmation_email_failed: " + e.message);
      }
    }

    // Rule 2: Notify admin / form owner
    if (form.notify_email) {
      try {
        const dataRows = Object.entries(data.data || {}).map(([k, v]) => 
          `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#999;font-size:13px;">${k}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#333;font-size:13px;">${v}</td></tr>`
        ).join("");

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: form.notify_email,
          subject: `Nueva respuesta: ${form.title}`,
          body: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;">
            <h2 style="color:#D1AB5C;">Nueva respuesta en formulario</h2>
            <p style="color:#666;">Formulario: <strong>${form.title}</strong></p>
            <p style="color:#666;">De: ${data.user_name || data.user_email}</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;">${dataRows}</table>
            <p style="color:#999;font-size:12px;">Revisa en el AdminCentro → Formularios</p>
          </div>`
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
        body: `${data.user_name || data.user_email} envió una respuesta`,
        date: new Date().toISOString(),
        type: "formulario",
        read: false
      });
      results.push("notification_created");
    } catch (e) {
      results.push("notification_failed: " + e.message);
    }

    // Rule 4: For membership forms, create directory entry
    if (form.category === "Membresía" && data.data) {
      try {
        const d = data.data;
        // Try to find common field patterns
        const name = d["Nombre completo"] || d["Nombre"] || data.user_name || "";
        const phone = d["Teléfono"] || d["Celular"] || d["Phone"] || "";
        if (name) {
          results.push("membership_data_captured: " + name);
        }
      } catch (e) {
        results.push("membership_processing_failed: " + e.message);
      }
    }

    // Rule 5: Send Telegram notification
    try {
      const TELEGRAM_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN");
      const TELEGRAM_CHAT = Deno.env.get("TELEGRAM_CHAT_ID");
      if (TELEGRAM_TOKEN && TELEGRAM_CHAT) {
        const msg = `📋 <b>Nuevo Formulario</b>\n\n📝 ${form.title}\n👤 ${data.user_name || data.user_email}\n📂 ${form.category}`;
        await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: TELEGRAM_CHAT, text: msg, parse_mode: "HTML" })
        });
        results.push("telegram_sent");
      }
    } catch (e) {
      results.push("telegram_failed: " + e.message);
    }

    return Response.json({ success: true, actions: results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});