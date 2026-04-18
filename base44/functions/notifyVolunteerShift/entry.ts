import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const base44 = createClientFromRequest(req);

    const { event, data, old_data } = payload;

    // Only process creates or updates where a volunteer was assigned
    const wasAssigned = event.type === 'create'
      ? !!data.voluntario_email
      : data.voluntario_email && data.voluntario_email !== old_data?.voluntario_email;

    if (!wasAssigned || !data.voluntario_email) {
      return Response.json({ success: true, skipped: true });
    }

    // Send email notification
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: data.voluntario_email,
      subject: `📋 Turno de Voluntariado Asignado — ${data.area} | NDFM`,
      body: `<div style="font-family:Georgia,serif;background:#171411;color:#fff;padding:32px;border-radius:20px;max-width:500px;margin:0 auto;border:1px solid rgba(209,171,92,0.3)">
        <div style="text-align:center;margin-bottom:24px">
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg" style="width:48px;height:48px;border-radius:50%;border:2px solid #D1AB5C" alt="NDFM"/>
          <p style="color:#D1AB5C;font-size:10px;letter-spacing:3px;margin:12px 0 4px;font-family:sans-serif;font-weight:800">TURNO ASIGNADO</p>
        </div>
        <h2 style="color:#fff;font-size:22px;text-align:center;margin:0 0 8px">¡Gracias por Servir!</h2>
        <p style="color:rgba(255,255,255,0.6);text-align:center;font-size:14px;margin-bottom:24px">Se te ha asignado un turno de voluntariado</p>
        <div style="background:rgba(209,171,92,0.08);border:1px solid rgba(209,171,92,0.2);border-radius:16px;padding:20px;margin-bottom:20px">
          <p style="color:#D1AB5C;font-size:11px;font-family:sans-serif;font-weight:bold;margin:0 0 12px;letter-spacing:2px">DETALLES</p>
          <p style="color:#fff;font-size:16px;font-weight:bold;margin:0 0 8px">🏛️ ${data.area}</p>
          <p style="color:rgba(255,255,255,0.7);font-size:14px;margin:0">📅 ${data.date} &nbsp; ⏰ ${data.time || 'Por confirmar'}</p>
        </div>
        <p style="color:rgba(255,255,255,0.5);text-align:center;font-size:12px;font-style:italic">"Cada uno ponga al servicio de los demás el don que haya recibido." — 1 Pedro 4:10</p>
      </div>`,
    }).catch(e => console.error("Email error:", e));

    // Send Telegram notification
    const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
    const chatId = (Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();

    if (botToken && chatId) {
      const telegramMsg = `🙋‍♂️ <b>Voluntario Asignado</b>\n\n` +
        `📋 <b>Área:</b> ${data.area}\n` +
        `📅 <b>Fecha:</b> ${data.date}\n` +
        `⏰ <b>Hora:</b> ${data.time || 'Por confirmar'}\n` +
        `👤 <b>Voluntario:</b> ${data.voluntario_email}\n\n` +
        `✅ Turno confirmado automáticamente`;

      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: telegramMsg, parse_mode: 'HTML' }),
      }).catch(e => console.error("Telegram error:", e));
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});