import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { event, data } = body;

    // Only allow trigger invocations or admins
    const isTrigger = !!event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin', 'pastor'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (!data) {
      return Response.json({ error: 'No data' }, { status: 400 });
    }

    const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
    const chatId = (Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();

    if (!botToken || !chatId) {
      return Response.json({ error: 'Telegram credentials not configured' }, { status: 500 });
    }

    const nombre = data.anonimo ? "Anónimo" : (data.nombre || "Miembro");
    const categoria = data.categoria || "General";
    const texto = data.texto || "";

    const message = `🙏 <b>Nueva Petición de Oración</b>\n\n<b>De:</b> ${nombre}\n<b>Categoría:</b> ${categoria}\n\n<i>"${texto.substring(0, 500)}"</i>\n\n📌 Responde en la app para marcarla como "En Oración"`;

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const result = await response.json();
    if (!result.ok) {
      console.error("Telegram send failed:", result.description);
    }

    // Create notification for pastoral team
    await base44.asServiceRole.entities.Notificacion.create({
      title: "Nueva Petición de Oración",
      message: `${nombre}: ${texto.substring(0, 100)}...`,
      type: "sistema",
      date: new Date().toISOString(),
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});