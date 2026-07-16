import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { email, name = '', categories = [], action = 'subscribe' } = body.args || body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return Response.json({ error: 'Ingresa un correo electrónico válido.' }, { status: 400 });
    }
    const status = action === 'unsubscribe' ? 'unsubscribed' : 'subscribed';
    const existing = await base44.asServiceRole.entities.NewsletterSubscriber.filter({ email: normalizedEmail }, '-updated_date', 1);
    const subscriber = existing[0]
      ? await base44.asServiceRole.entities.NewsletterSubscriber.update(existing[0].id, { name: String(name).trim(), categories, status })
      : await base44.asServiceRole.entities.NewsletterSubscriber.create({ email: normalizedEmail, name: String(name).trim(), categories, locale: 'es', status });
    return Response.json({ subscriber, deduplicated: Boolean(existing[0]) });
  } catch (error) {
    console.error('Newsletter subscriber update failed:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});