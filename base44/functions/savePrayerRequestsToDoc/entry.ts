import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'pastor', 'lider'].includes(user.role)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googledocs");
    const peticiones = await base44.asServiceRole.entities.PeticionOracion.list("-created_date", 100);
    const today = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });

    const requests = [];
    let idx = 1;

    const addText = (text, style) => {
      requests.push({ insertText: { location: { index: idx }, text: text + "\n" } });
      const start = idx;
      idx += text.length + 1;
      if (style) requests.push({ updateParagraphStyle: { range: { startIndex: start, endIndex: idx }, paragraphStyle: { namedStyleType: style }, fields: "namedStyleType" } });
    };

    addText(`Peticiones de Oración — ${today}`, "HEADING_1");
    addText(`Total: ${peticiones.length} peticiones | Activas: ${peticiones.filter(p => p.status === 'activa').length}`, "SUBTITLE");
    addText("");

    // Active prayers first
    const active = peticiones.filter(p => p.status === 'activa');
    const answered = peticiones.filter(p => p.status === 'respondida');

    if (active.length > 0) {
      addText("Peticiones Activas", "HEADING_2");
      for (const p of active) {
        const name = p.anonimo ? "Anónimo" : (p.nombre || "Sin nombre");
        const cat = p.categoria || "General";
        const orando = p.praying_count || 0;
        addText(`☐ [${cat}] ${name} — ${p.texto}`, null);
        addText(`   Orando: ${orando} personas | Privacidad: ${p.privacy || 'pública'} | Fecha: ${new Date(p.created_date).toLocaleDateString('es-ES')}`, null);
        addText("");
      }
    }

    if (answered.length > 0) {
      addText("Peticiones Respondidas", "HEADING_2");
      for (const p of answered) {
        const name = p.anonimo ? "Anónimo" : (p.nombre || "Sin nombre");
        addText(`✓ [${p.categoria || 'General'}] ${name} — ${p.texto}`, null);
        addText("");
      }
    }

    // Create doc
    const title = `Peticiones de Oración — ${today}`;
    const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });
    if (!createRes.ok) return Response.json({ error: "Failed to create doc" }, { status: 500 });
    const doc = await createRes.json();

    await fetch(`https://docs.googleapis.com/v1/documents/${doc.documentId}:batchUpdate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ requests })
    });

    return Response.json({ success: true, documentUrl: `https://docs.google.com/document/d/${doc.documentId}/edit`, count: peticiones.length });
  } catch (error) {
    console.error("savePrayerRequestsToDoc error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});