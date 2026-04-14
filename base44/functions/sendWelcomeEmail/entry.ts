import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  let base44;
  try {
    base44 = createClientFromRequest(req);
  } catch (err) {
    console.error("SDK init error:", err.message);
    return Response.json({ error: "SDK init failed: " + err.message }, { status: 500 });
  }

  try {
    // Test basic service role access
    const users = await base44.asServiceRole.entities.User.list("-created_date", 10);
    console.log(`Found ${users.length} recent users`);
    
    // Check for new users in last 15 minutes
    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const newUsers = users.filter(u => u.created_date >= cutoff && u.email);
    
    if (newUsers.length === 0) {
      return Response.json({ success: true, message: "No new users in last 15 min", totalUsers: users.length });
    }

    let processed = 0;

    for (const user of newUsers) {
      const name = user.full_name || "Familia";
      
      // Welcome email
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        from_name: "Nación de Fe Michigan",
        subject: "🙏 ¡Bienvenido(a) a Nación de Fe Michigan!",
        body: `<div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#171411;color:#fff;border-radius:16px;overflow:hidden"><div style="background:linear-gradient(135deg,#D1AB5C,#A6801C);padding:40px 30px;text-align:center"><h1 style="color:#171411;margin:0;font-size:28px">¡Bienvenido(a), ${name}!</h1></div><div style="padding:30px"><p style="color:#ccc;line-height:1.8;font-size:16px">Nos alegra tenerte en nuestra familia digital. Explora devocionales, eventos, predicaciones y más.</p><p style="color:#D1AB5C;font-style:italic;text-align:center;margin-top:24px">"Porque yo sé los planes que tengo para vosotros."</p><p style="color:#666;font-size:12px;text-align:center">— Jeremías 29:11</p></div></div>`
      });

      // Telegram alert
      const BOT = Deno.env.get("TELEGRAM_BOT_TOKEN");
      const CHAT = Deno.env.get("TELEGRAM_CHAT_ID");
      if (BOT && CHAT) {
        await fetch(`https://api.telegram.org/bot${BOT}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: CHAT, text: `👋 Nuevo: ${name} (${user.email})`, parse_mode: "Markdown" })
        }).catch(() => {});
      }

      // In-app notification
      await base44.asServiceRole.entities.Notificacion.create({
        title: "¡Bienvenido(a)!",
        message: `Hola ${name}, explora devocionales, eventos y más.`,
        type: "sistema",
        date: new Date().toISOString(),
        user_email: user.email,
        sent_by: "Sistema"
      });

      processed++;
    }
    
    return Response.json({ success: true, processed });
  } catch (error) {
    console.error("Error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});