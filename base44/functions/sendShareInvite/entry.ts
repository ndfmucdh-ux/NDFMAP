import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { itemId, email, role, message } = await req.json();
    if (!itemId || !email || !role) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Fetch the item
    const item = await base44.entities.SharedItem.get(itemId);
    if (!item) {
      return Response.json({ error: 'Item not found' }, { status: 404 });
    }

    // Only owner or editors can share
    const isOwner = item.owner_email === user.email;
    const isEditor = (item.shared_with || []).some(s => s.email === user.email && s.role === 'editor');
    if (!isOwner && !isEditor) {
      return Response.json({ error: 'No permission to share this item' }, { status: 403 });
    }

    // Add to shared_with array
    const sharedWith = item.shared_with || [];
    const existingIdx = sharedWith.findIndex(s => s.email === email);
    if (existingIdx >= 0) {
      sharedWith[existingIdx].role = role;
    } else {
      sharedWith.push({
        email,
        name: '',
        role,
        invited_at: new Date().toISOString(),
        accepted: false
      });
    }

    await base44.asServiceRole.entities.SharedItem.update(itemId, { shared_with: sharedWith });

    // Send email invitation
    const customMessage = message ? `\n\nMensaje: "${message}"` : '';
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      subject: `${user.full_name || user.email} compartió "${item.title}" contigo`,
      body: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:20px;">
        <div style="background:#171411;border-radius:16px;padding:30px;text-align:center;">
          <h2 style="color:#D1AB5C;margin:0 0 8px;">NDFM</h2>
          <p style="color:#fff;font-size:18px;font-weight:bold;margin:0 0 4px;">${item.title}</p>
          <p style="color:rgba(255,255,255,0.6);font-size:13px;margin:0 0 16px;">${user.full_name || user.email} te ha invitado como <strong style="color:#D1AB5C;">${role === 'editor' ? 'Editor' : 'Visualizador'}</strong></p>
          ${item.description ? `<p style="color:rgba(255,255,255,0.5);font-size:12px;margin:0 0 16px;">${item.description}</p>` : ''}
          ${customMessage ? `<p style="color:rgba(255,255,255,0.5);font-size:12px;margin:0 0 16px;">${customMessage}</p>` : ''}
          <p style="color:rgba(255,255,255,0.4);font-size:11px;">Abre la app de NDFM para ver este contenido compartido.</p>
        </div>
      </div>`
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});