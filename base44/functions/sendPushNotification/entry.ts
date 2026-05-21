import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { title, message, type, segment, targetEmails } = await req.json();
    if (!title || !message) {
      return Response.json({ error: 'title and message are required' }, { status: 400 });
    }

    const dateStr = new Date().toISOString().split('T')[0];

    // Create notification records
    if (targetEmails && targetEmails.length > 0) {
      // Send to specific users
      const records = targetEmails.map(email => ({
        title,
        message,
        type: type || 'sistema',
        date: dateStr,
        read: false,
        user_email: email,
        segment: segment || '',
        sent_by: user.email,
      }));
      await base44.asServiceRole.entities.Notificacion.bulkCreate(records);
    } else {
      // Broadcast to all (empty user_email = visible to everyone)
      await base44.asServiceRole.entities.Notificacion.create({
        title,
        message,
        type: type || 'sistema',
        date: dateStr,
        read: false,
        user_email: '',
        segment: segment || '',
        sent_by: user.email,
      });
    }

    // Also send email to targeted users if provided
    if (targetEmails && targetEmails.length > 0 && targetEmails.length <= 20) {
      for (const email of targetEmails) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          subject: `NDFM — ${title}`,
          body: `
<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:32px;background:#171411;color:#fff;border-radius:20px;border:1px solid rgba(209,171,92,0.3)">
  <div style="text-align:center;margin-bottom:24px">
    <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg" style="width:56px;height:56px;border-radius:50%;object-fit:cover" />
    <p style="color:#D1AB5C;font-size:10px;font-weight:800;letter-spacing:3px;margin-top:8px">NACIÓN DE FE MICHIGAN</p>
  </div>
  <h1 style="color:#D1AB5C;font-size:22px;text-align:center;margin-bottom:8px">${title}</h1>
  <div style="width:40px;height:3px;background:#D1AB5C;margin:12px auto 20px;border-radius:99px"></div>
  <p style="line-height:1.9;font-size:15px;color:rgba(255,255,255,0.8)">${message}</p>
  <hr style="border-color:rgba(209,171,92,0.15);margin:28px 0"/>
  <p style="text-align:center;color:rgba(255,255,255,0.25);font-size:10px">Nación de Fe Michigan — UCDH</p>
</div>`
        });
      }
    }

    // Send via Telegram if configured
    const telegramToken = Deno.env.get('TELEGRAM_BOT_TOKEN');
    const telegramChatId = Deno.env.get('TELEGRAM_CHAT_ID');
    if (telegramToken && telegramChatId) {
      const tgMsg = `📢 *${title}*\n\n${message}\n\n_Enviado por ${user.full_name || user.email}_`;
      await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: telegramChatId, text: tgMsg, parse_mode: 'Markdown' }),
      });
    }

    return Response.json({ success: true, message: 'Notification sent' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});