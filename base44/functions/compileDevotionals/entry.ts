import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const args = body.args || body;
    const isScheduledAutomation = Boolean(Deno.env.get("AUTOMATION_SHARED_SECRET")) && args.automation_token === Deno.env.get("AUTOMATION_SHARED_SECRET");

    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      const user = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(user?.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!isScheduledAutomation) {
      return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
    }

    const devotionals = await base44.asServiceRole.entities.Devocional.list("-created_date", 20);
    if (devotionals.length === 0) return Response.json({ success: true, message: "No devocionales" });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googledocs');
    
    const res = await fetch('https://docs.googleapis.com/v1/documents', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: `Compilación Devocionales NDFM - ${new Date().toLocaleDateString()}` })
    });
    
    if (!res.ok) throw new Error(await res.text());
    const doc = await res.json();
    const documentId = doc.documentId;
    
    let text = "Compilación de Devocionales NDFM\n\n";
    devotionals.forEach(d => {
      text += `Título: ${d.title}\nVersículo: ${d.versiculo || 'N/A'}\nReflexión: ${d.reflexion}\n\n---\n\n`;
    });
    
    await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [{
          insertText: { location: { index: 1 }, text }
        }]
      })
    });

    return Response.json({ success: true, documentId });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});