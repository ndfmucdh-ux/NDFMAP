import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { message, parse_mode } = await req.json();
    if (!message) {
      return Response.json({ error: 'Message is required' }, { status: 400 });
    }

    const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
    const chatId = (Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();

    if (!botToken || !chatId) {
      return Response.json({ error: 'Telegram credentials not configured' }, { status: 500 });
    }

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: parse_mode || 'HTML',
      }),
    });

    const result = await response.json();

    if (!result.ok) {
      return Response.json({ error: result.description || 'Telegram API error' }, { status: 500 });
    }

    // Log the notification
    await base44.asServiceRole.entities.Notificacion.create({
      title: "Mensaje Telegram Enviado",
      message: message.substring(0, 200),
      type: "telegram",
      date: new Date().toISOString(),
    });

    return Response.json({ success: true, message_id: result.result.message_id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});