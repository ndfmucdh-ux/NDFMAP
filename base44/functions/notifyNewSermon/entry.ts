import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    if (!data || !data.title) {
      return Response.json({ message: 'No sermon data' }, { status: 200 });
    }

    const sermon = data;
    const subscribers = await base44.asServiceRole.entities.NewsletterSubscription.filter({ active: true });
    
    if (subscribers.length === 0) {
      return Response.json({ message: 'No active subscribers' }, { status: 200 });
    }

    // Determine category
    const category = (sermon.category || '').toLowerCase();
    const isEscuela = category.includes('escuela') || (sermon.series || '').toLowerCase().includes('escuela');
    const isDevocional = category.includes('devocional');
    const isSermon = !isEscuela && !isDevocional;

    const relevantSubs = subscribers.filter(sub => {
      const cats = sub.categories || [];
      if (isEscuela && cats.includes('escuelas')) return true;
      if (isDevocional && cats.includes('devocionales')) return true;
      if (isSermon && cats.includes('sermones')) return true;
      return false;
    });

    if (relevantSubs.length === 0) {
      return Response.json({ message: 'No matching subscribers for this category' }, { status: 200 });
    }

    let sent = 0;
    for (const sub of relevantSubs) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: sub.email,
          from_name: 'NDFM — Nación de Fe',
          subject: `📖 Nuevo Mensaje: ${sermon.title}`,
          body: `
            <div style="font-family:'Playfair Display',Georgia,serif;background:#171411;padding:40px 20px;color:#fff;">
              <div style="max-width:600px;margin:0 auto;">
                <div style="text-align:center;margin-bottom:30px;">
                  <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg" alt="NDFM" style="width:60px;height:60px;border-radius:50%;"/>
                  <p style="color:#D1AB5C;font-size:11px;letter-spacing:3px;margin-top:10px;">NACIÓN DE FE MICHIGAN</p>
                </div>
                <div style="background:#211F1A;border:1px solid rgba(209,171,92,0.15);border-radius:16px;padding:30px;">
                  ${sermon.series ? `<span style="background:rgba(209,171,92,0.15);color:#D1AB5C;font-size:10px;padding:4px 12px;border-radius:20px;font-weight:bold;">${sermon.series}</span>` : ''}
                  <h1 style="color:#fff;font-size:24px;margin:15px 0 10px;">${sermon.title}</h1>
                  <p style="color:#D1AB5C;font-size:13px;">${sermon.speaker || 'NDFM'} ${sermon.date ? '· ' + sermon.date : ''}</p>
                  ${sermon.ai_summary ? `<div style="margin-top:20px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.05);color:rgba(255,255,255,0.7);font-size:14px;line-height:1.8;">${sermon.ai_summary.substring(0, 500)}...</div>` : ''}
                  <a href="https://naciondefe.app/sermon?id=${sermon.id || ''}" style="display:inline-block;margin-top:20px;background:#D1AB5C;color:#171411;font-weight:bold;font-size:13px;padding:12px 24px;border-radius:12px;text-decoration:none;">Ver Mensaje Completo →</a>
                </div>
                <p style="text-align:center;color:rgba(255,255,255,0.2);font-size:10px;margin-top:30px;">Nación de Fe Michigan · UCDH — Casa Apostólica de Avivamiento</p>
              </div>
            </div>
          `
        });
        sent++;
      } catch (e) {
        console.error(`Failed to send to ${sub.email}:`, e.message);
      }
    }

    return Response.json({ message: `Sent to ${sent} of ${relevantSubs.length} subscribers` });
  } catch (error) {
    console.error('Newsletter error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});