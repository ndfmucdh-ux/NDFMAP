import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googleslides');
    
    const res = await fetch('https://slides.googleapis.com/v1/presentations', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: `Actividades Mensuales NDFM - ${new Date().toLocaleDateString()}` })
    });
    
    if (!res.ok) throw new Error(await res.text());
    const presentation = await res.json();
    
    return Response.json({ success: true, presentationId: presentation.presentationId });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});