import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googledocs');
    
    const res = await fetch('https://docs.googleapis.com/v1/documents', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: `Esquema de Sermón - ${new Date().toLocaleDateString()}` })
    });
    
    if (!res.ok) throw new Error(await res.text());
    const doc = await res.json();
    
    await fetch(`https://docs.googleapis.com/v1/documents/${doc.documentId}:batchUpdate`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [{
          insertText: {
            location: { index: 1 },
            text: "1. Título del Sermón:\n2. Versículo Clave:\n3. Puntos Principales:\n   a.\n   b.\n   c.\n4. Conclusión y Llamado a la Acción:\n"
          }
        }]
      })
    });

    return Response.json({ success: true, documentId: doc.documentId });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});