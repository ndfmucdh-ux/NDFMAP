import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);

    // Only allow trigger invocations or admins
    const isTrigger = !!body?.event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const sermon = body.data;
    if (!sermon || !sermon.title) {
      return Response.json({ status: 'skipped', reason: 'No sermon title' });
    }

    // Only process if sermon has summary content
    if (!sermon.ai_summary && (!sermon.key_takeaways || sermon.key_takeaways.length === 0)) {
      return Response.json({ status: 'skipped', reason: 'No summary content yet' });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googledocs');

    const stripHtml = (html) => html?.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim() || '';
    const summaryText = stripHtml(sermon.ai_summary || '');
    const takeaways = sermon.key_takeaways || [];
    const scripture = sermon.main_scripture || '';

    // Generate devotional-style markdown via AI
    const aiResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un escritor devocional cristiano. Genera un resumen organizado del siguiente sermón en formato devocional elegante, en español, usando formato Markdown.

**Sermón:** ${sermon.title}
**Predicador:** ${sermon.speaker || 'No especificado'}
**Serie:** ${sermon.series || 'No especificada'}
**Fecha:** ${sermon.date || ''}
**Escritura Principal:** ${scripture}

**Resumen IA:**
${summaryText}

**Puntos Clave:**
${takeaways.map((t, i) => `${i + 1}. ${t}`).join('\n')}

Formato requerido (usa exactamente esta estructura con markdown):

### ✦ [Título del Sermón]
**[Predicador]** — *[Fecha]* — Serie: *[Serie]*

---

### 📖 Escritura Principal
> "[Texto del versículo si está disponible]"
> — *[Referencia]*

---

### 🕊️ Reflexión Devocional
[Resumen devocional de 3-4 párrafos, con tono inspirador y aplicación práctica. Usa **negrita** para frases clave y *cursiva* para énfasis espiritual.]

---

### ✅ Puntos Clave del Mensaje
[Lista numerada con cada punto expandido en 1-2 oraciones]

---

### 🙏 Oración de Cierre
[Una oración corta pero poderosa basada en el mensaje]

---

*Generado con IA — Nación de Fe Michigan*`,
      response_json_schema: {
        type: "object",
        properties: {
          markdown_content: { type: "string" }
        }
      }
    });

    const markdownContent = aiResult.markdown_content || '';

    // Build document requests
    const requests = [];
    let idx = 1;

    const addText = (text, style) => {
      requests.push({ insertText: { location: { index: idx }, text: text + '\n' } });
      const start = idx;
      idx += text.length + 1;
      if (style) {
        requests.push({ updateParagraphStyle: { range: { startIndex: start, endIndex: idx }, paragraphStyle: { namedStyleType: style }, fields: 'namedStyleType' } });
      }
    };

    // Title
    addText(`Notas del Sermón: ${sermon.title}`, 'HEADING_1');
    addText(`${sermon.speaker || ''} — ${sermon.date || ''} — ${sermon.series || ''}`, 'SUBTITLE');
    addText('');
    
    // Write the full markdown content as plain text in the doc
    const lines = markdownContent.split('\n');
    for (const line of lines) {
      if (line.startsWith('### ')) {
        addText(line.replace('### ', ''), 'HEADING_2');
      } else if (line.startsWith('> ')) {
        addText(line.replace('> ', '  '));
      } else if (line === '---') {
        addText('─────────────────────────────');
      } else {
        addText(line.replace(/\*\*/g, '').replace(/\*/g, ''));
      }
    }

    addText('');
    addText(`Generado desde NDFM App — ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}`);

    // Create Google Doc
    const title = `📖 Notas: ${sermon.title} — ${sermon.speaker || 'NDFM'}`;
    const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    if (!createRes.ok) {
      console.error('Google Docs create failed:', await createRes.text());
      return Response.json({ error: 'Failed to create document' }, { status: 500 });
    }
    const doc = await createRes.json();

    // Populate
    const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${doc.documentId}:batchUpdate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests })
    });
    if (!updateRes.ok) {
      console.error('Google Docs populate failed:', await updateRes.text());
    }

    // Save the doc URL back to the sermon record
    try {
      await base44.asServiceRole.entities.Sermon.update(sermon.id, {
        pdf_url: `https://docs.google.com/document/d/${doc.documentId}/edit`
      });
    } catch (e) {
      console.error('Failed to update sermon with doc URL:', e.message);
    }

    return Response.json({
      success: true,
      documentId: doc.documentId,
      documentUrl: `https://docs.google.com/document/d/${doc.documentId}/edit`,
      sermonTitle: sermon.title
    });
  } catch (error) {
    console.error('autoSermonSummaryDoc error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});