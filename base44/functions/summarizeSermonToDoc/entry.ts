import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'pastor', 'lider'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { sermonId } = await req.json();
    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googledocs");

    // Fetch sermon data
    const sermons = await base44.asServiceRole.entities.Sermon.filter({ id: sermonId });
    if (!sermons.length) return Response.json({ error: "Sermon not found" }, { status: 404 });
    const sermon = sermons[0];

    // Strip HTML tags for plain text content
    const stripHtml = (html) => html?.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim() || '';

    const summaryText = stripHtml(sermon.ai_summary || '');
    const takeaways = (sermon.key_takeaways || []).map((t, i) => `${i + 1}. ${t}`).join('\n');

    // Build document content
    const requests = [];
    let idx = 1;

    const addText = (text, style) => {
      requests.push({ insertText: { location: { index: idx }, text: text + "\n" } });
      const start = idx;
      idx += text.length + 1;
      if (style) {
        requests.push({ updateParagraphStyle: { range: { startIndex: start, endIndex: idx }, paragraphStyle: { namedStyleType: style }, fields: "namedStyleType" } });
      }
    };

    addText(sermon.title, "HEADING_1");
    addText(`${sermon.speaker} — ${sermon.date || ''} — ${sermon.series || ''}`, "SUBTITLE");
    addText('');

    if (takeaways) {
      addText('Puntos Clave', "HEADING_2");
      addText(takeaways);
      addText('');
    }

    if (summaryText) {
      addText('Resumen Devocional', "HEADING_2");
      addText(summaryText);
    }

    addText('');
    addText(`Generado desde NDFM App — ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}`);

    // Create Google Doc
    const title = `Notas: ${sermon.title} — ${sermon.speaker}`;
    const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });
    if (!createRes.ok) {
      console.error("Google Docs create failed:", await createRes.text());
      return Response.json({ error: "Failed to create document" }, { status: 500 });
    }
    const doc = await createRes.json();

    // Populate
    await fetch(`https://docs.googleapis.com/v1/documents/${doc.documentId}:batchUpdate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ requests })
    });

    return Response.json({
      success: true,
      documentId: doc.documentId,
      documentUrl: `https://docs.google.com/document/d/${doc.documentId}/edit`,
      sermonTitle: sermon.title
    });
  } catch (error) {
    console.error("summarizeSermonToDoc error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});