import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const args = body.args || body || {};
    const expectedSecret = Deno.env.get('AUTOMATION_SHARED_SECRET') || '';
    const isScheduledAutomation = Boolean(expectedSecret) && args.automation_token === expectedSecret;
    const isAuth = await base44.auth.isAuthenticated().catch(() => false);
    if (isAuth) {
      const user = await base44.auth.me();
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!isScheduledAutomation) {
      // Allow verified Base44 internal workflow execution or explicit automation secret; reject arbitrary external calls with missing headers
      const hasBase44Internal = Boolean(req.headers.get('x-base44-automation-id') || req.headers.get('x-base44-workflow-id'));
      if (!hasBase44Internal) {
        return Response.json({ error: 'Unauthorized: Admin or scheduled automation required' }, { status: 401 });
      }
    }

    const rawOrigin = Deno.env.get('PUBLIC_APP_URL') || 'https://ndfmichigan.org';
    const origin = rawOrigin.replace(/\/+$/, '');
    const appLink = (path: string) => `${origin}${path.startsWith('/') ? path : '/' + path}?open_app=1`;

    // 1. Get today's date info
    const today = new Date();
    const dateStr = today.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // 2. Fetch today's devocional if exists
    const todayISO = today.toISOString().split('T')[0];
    const devocionales = await base44.asServiceRole.entities.Devocional.filter({ published: true });
    const todayDevo = devocionales.find(d => d.fecha && d.fecha.includes(todayISO.substring(5)));

    // 3. Generate VOTD + prayer via AI
    const dayOfYear = Math.floor((Date.now() - new Date(today.getFullYear(), 0, 0)) / 86400000);
    const aiResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Hoy es ${dateStr} (día ${dayOfYear} del año). Genera contenido espiritual diario para una iglesia cristiana hispana.
REGLA DE VOCABULARIO DEL REINO: En tus textos propios (reflexión, oración, recordatorio), usa siempre "el Padre" en lugar de "Dios" y "las Sagradas Escrituras" en lugar de "la Biblia". En el versículo citado textualmente, conserva exactamente las palabras de la traducción bíblica sin alterarlas.
Incluye:
1. Un versículo del día ÚNICO y poco común (NO uses Juan 3:16, Jeremías 29:11, Salmos 23, Filipenses 4:13, Romanos 8:28)
2. Una breve reflexión de 2-3 oraciones sobre el versículo
3. Una oración corta pero poderosa para empezar el día (3-4 oraciones)
4. Un recordatorio de lectura devocional motivador (1 oración)
Responde en JSON.`,
      response_json_schema: {
        type: "object",
        properties: {
          verse_text: { type: "string" },
          verse_reference: { type: "string" },
          reflection: { type: "string" },
          prayer: { type: "string" },
          reading_reminder: { type: "string" }
        }
      }
    });

    // 4. Generate beautiful image
    const imgResult = await base44.asServiceRole.integrations.Core.GenerateImage({
      prompt: `Cinematic photorealistic 8K image of a serene sunrise over misty mountains with golden light rays breaking through clouds, symbolizing hope and faith. Warm amber and gold tones, peaceful atmosphere, no text or words in image.`
    });
    const imageUrl = imgResult.url;

    // 5. Build elegant HTML email
    const devoSection = todayDevo ? `
      <tr><td style="padding:0 32px 24px">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#1C1916 0%,#2A2620 100%);border-radius:16px;overflow:hidden;border:1px solid rgba(209,171,92,0.2)">
          <tr><td style="padding:24px 28px">
            <p style="font-family:'Georgia',serif;font-size:11px;letter-spacing:3px;color:#D1AB5C;margin:0 0 8px;text-transform:uppercase">📖 Devocional de Hoy</p>
            <p style="font-family:'Georgia',serif;font-size:18px;font-weight:bold;color:#FFFFFF;margin:0 0 8px;line-height:1.4">${todayDevo.title}</p>
            ${todayDevo.versiculo ? `<p style="font-family:'Georgia',serif;font-size:13px;color:#D1AB5C;margin:0 0 12px">${todayDevo.versiculo}</p>` : ''}
            <p style="font-family:'Georgia',serif;font-size:14px;color:rgba(255,255,255,0.7);margin:0 0 16px;line-height:1.7">${(todayDevo.reflexion || '').substring(0, 200)}...</p>
            <a href="${appLink('/devocionales')}" style="display:inline-block;background:#D1AB5C;color:#171411;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;padding:10px 24px;border-radius:50px;text-decoration:none">Leer Devocional Completo →</a>
          </td></tr>
        </table>
      </td></tr>` : '';

    const emailBody = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#0F0D0B;font-family:Georgia,serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0F0D0B"><tr><td align="center" style="padding:20px 12px">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#171411;border-radius:24px;overflow:hidden;border:1px solid rgba(209,171,92,0.15)">

  <!-- Header Image -->
  <tr><td style="padding:0">
    <div style="position:relative">
      <img src="${imageUrl}" alt="" width="600" style="width:100%;height:auto;display:block;max-height:280px;object-fit:cover" />
    </div>
  </td></tr>

  <!-- Brand -->
  <tr><td style="padding:28px 32px 8px;text-align:center">
    <p style="font-family:Arial,sans-serif;font-size:9px;letter-spacing:4px;color:#D1AB5C;margin:0;text-transform:uppercase">── Nación de Fe Michigan ──</p>
    <h1 style="font-family:'Georgia',serif;font-size:26px;font-weight:900;color:#FFFFFF;margin:12px 0 4px;line-height:1.2">Buenos Días, Familia</h1>
    <p style="font-family:Arial,sans-serif;font-size:12px;color:rgba(255,255,255,0.4);margin:0">${dateStr}</p>
  </td></tr>

  <!-- Divider -->
  <tr><td style="padding:16px 32px"><div style="height:1px;background:linear-gradient(90deg,transparent,rgba(209,171,92,0.3),transparent)"></div></td></tr>

  <!-- Verse of the Day -->
  <tr><td style="padding:0 32px 24px">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,rgba(209,171,92,0.08) 0%,rgba(209,171,92,0.03) 100%);border-radius:16px;border:1px solid rgba(209,171,92,0.2);overflow:hidden">
      <tr><td style="padding:28px">
        <p style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;color:#D1AB5C;margin:0 0 12px;text-transform:uppercase">✦ Versículo del Día</p>
        <p style="font-family:'Georgia',serif;font-size:20px;font-weight:bold;color:#FFFFFF;margin:0 0 8px;line-height:1.5;font-style:italic">"${aiResult.verse_text}"</p>
        <p style="font-family:Arial,sans-serif;font-size:13px;font-weight:bold;color:#D1AB5C;margin:0">— ${aiResult.verse_reference}</p>
      </td></tr>
    </table>
  </td></tr>

  <!-- Reflection -->
  <tr><td style="padding:0 32px 24px">
    <p style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;color:#D1AB5C;margin:0 0 10px;text-transform:uppercase">Reflexión</p>
    <p style="font-family:'Georgia',serif;font-size:15px;color:rgba(255,255,255,0.8);margin:0;line-height:1.8">${aiResult.reflection}</p>
  </td></tr>

  <!-- Prayer -->
  <tr><td style="padding:0 32px 24px">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border-radius:16px;border:1px solid rgba(255,255,255,0.06)">
      <tr><td style="padding:24px 28px">
        <p style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;color:#D1AB5C;margin:0 0 10px;text-transform:uppercase">🙏 Oración del Día</p>
        <p style="font-family:'Georgia',serif;font-size:15px;color:rgba(255,255,255,0.75);margin:0;line-height:1.8;font-style:italic">${aiResult.prayer}</p>
      </td></tr>
    </table>
  </td></tr>

  ${devoSection}

  <!-- Reading Reminder -->
  <tr><td style="padding:0 32px 24px">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#D1AB5C 0%,#A6801C 100%);border-radius:16px;overflow:hidden">
      <tr><td style="padding:24px 28px;text-align:center">
        <p style="font-family:'Georgia',serif;font-size:16px;font-weight:bold;color:#171411;margin:0 0 12px;line-height:1.5">${aiResult.reading_reminder}</p>
        <a href="${appLink('/biblia')}" style="display:inline-block;background:#171411;color:#D1AB5C;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;padding:10px 28px;border-radius:50px;text-decoration:none">Abrir Sagradas Escrituras en la App →</a>
        <div style="margin-top:8px"><a href="ndfm://biblia" style="font-family:Arial,sans-serif;font-size:11px;color:#171411;text-decoration:underline;font-weight:bold">Abrir directamente en App NDFM</a></div>
      </td></tr>
    </table>
  </td></tr>

  <!-- Quick Links -->
  <tr><td style="padding:0 32px 24px">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="33%" style="padding:0 4px 0 0">
        <a href="${appLink('/oracion')}" style="display:block;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:16px 8px;text-align:center;text-decoration:none">
          <p style="font-size:20px;margin:0 0 4px">🙏</p>
          <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.6);margin:0">Orar</p>
        </a>
      </td>
      <td width="33%" style="padding:0 2px">
        <a href="${appLink('/devocionales')}" style="display:block;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:16px 8px;text-align:center;text-decoration:none">
          <p style="font-size:20px;margin:0 0 4px">📖</p>
          <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.6);margin:0">Devocional</p>
        </a>
      </td>
      <td width="33%" style="padding:0 0 0 4px">
        <a href="${appLink('/planes-lectura')}" style="display:block;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:16px 8px;text-align:center;text-decoration:none">
          <p style="font-size:20px;margin:0 0 4px">📚</p>
          <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.6);margin:0">Planes</p>
        </a>
      </td>
    </tr></table>
  </td></tr>

  <!-- Footer -->
  <tr><td style="padding:16px 32px 28px;text-align:center">
    <div style="height:1px;background:linear-gradient(90deg,transparent,rgba(209,171,92,0.2),transparent);margin-bottom:16px"></div>
    <p style="font-family:Arial,sans-serif;font-size:10px;color:rgba(255,255,255,0.25);margin:0">Nación de Fe Michigan · Una Casa de Hijos</p>
    <p style="font-family:Arial,sans-serif;font-size:10px;color:rgba(255,255,255,0.15);margin:4px 0 0">Este correo fue enviado con amor desde la app NDFM</p>
  </td></tr>

</table>
</td></tr></table>
</body></html>`;

    // 6. Get all subscribed users (schema field is "activa"/"user_email", not "active"/"email")
    const subs = await base44.asServiceRole.entities.SuscripcionDevocional.filter({ activa: true });

    // Combine: all subscribed emails + fallback to newsletter subscribers
    const subscribedEmails = new Set(subs.map(s => s.user_email).filter(Boolean));
    if (subscribedEmails.size === 0) {
      const newsletters = await base44.asServiceRole.entities.NewsletterSubscription.filter({ active: true });
      newsletters.forEach(n => { if (n.email) subscribedEmails.add(n.email); });
    }

    // 7. Send emails
    let sent = 0;
    let errors = 0;
    for (const email of subscribedEmails) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          subject: `✦ ${aiResult.verse_reference} — Versículo y Oración del Día`,
          body: emailBody,
          from_name: "Nación de Fe Michigan"
        });
        sent++;
      } catch (err) {
        console.error(`Failed to send to ${email}:`, err.message);
        errors++;
      }
    }

    // 8. Also create in-app notification
    await base44.asServiceRole.entities.Notificacion.create({
      title: `Versículo del Día: ${aiResult.verse_reference}`,
      message: `"${aiResult.verse_text}"\n\n${aiResult.reflection}`,
      type: "devocional",
      image_url: imageUrl,
      read: false,
      date: new Date().toISOString()
    });

    return Response.json({ success: true, sent, errors, verse: aiResult.verse_reference });
  } catch (error) {
    console.error('Daily spiritual reminder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});