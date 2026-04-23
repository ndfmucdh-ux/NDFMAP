// Smart import: AI classifies DOCX files as sermon vs non-sermon content
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import mammoth from 'npm:mammoth@1.8.0';
import { Buffer } from 'node:buffer';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || (user.role !== 'admin' && !['pastords@me.com','endofchaos77@gmail.com'].includes(user.email))) {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    const { fileUrls, speaker, dryRun } = await req.json();
    if (!fileUrls || !Array.isArray(fileUrls) || fileUrls.length === 0) {
      return Response.json({ error: 'fileUrls array required' }, { status: 400 });
    }

    const results = [];
    const speakerName = speaker || "Ap. Danny Soria";

    for (let i = 0; i < fileUrls.length; i++) {
      const url = fileUrls[i];
      const filename = url.split('/').pop().replace(/^[a-f0-9]+_/, '').replace(/\.docx$/i, '');

      try {
        // Download and extract text from DOCX
        const fileResp = await fetch(url);
        const arrayBuf = await fileResp.arrayBuffer();
        const buf = Buffer.from(arrayBuf);
        const { value: rawText } = await mammoth.extractRawText({ buffer: buf });

        if (!rawText || rawText.trim().length < 50) {
          results.push({ url, filename, status: "skipped", reason: "empty or unreadable" });
          continue;
        }

        // Use AI to classify and extract metadata
        const analysis = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt: `Analyze this church service document. Determine if it's a SERMON/MESSAGE (predicación/mensaje/enseñanza bíblica) or something else (announcements, worship songs, testimony, prayer list, event info, logistics).

DOCUMENT FILENAME: "${filename}"
DOCUMENT TEXT (first 6000 chars):
${rawText.substring(0, 6000)}

RULES:
- A SERMON has biblical teaching, scripture references, spiritual points/lessons, and a clear message structure.
- Announcements, worship song lyrics, prayer lists, event logistics, testimonies, offering talks, welcome scripts, worship moment descriptions = NOT a sermon.
- If the document contains BOTH sermon content AND other content (like announcements at the beginning), classify as "sermon" if there's substantial teaching content (at least several paragraphs of biblical teaching).
- Extract the sermon title from the content (not the filename). Look for a main heading, theme, or topic.
- Extract any date mentioned in the document.
- Extract a series name if mentioned (e.g. "Celebración al Rey", "Caminando en Su Palabra", etc.)

Respond with the JSON.`,
          response_json_schema: {
            type: "object",
            properties: {
              is_sermon: { type: "boolean", description: "true if this is a sermon/biblical message, false if it's announcements/worship/testimony/logistics" },
              confidence: { type: "string", enum: ["high", "medium", "low"], description: "How confident you are in the classification" },
              content_type: { type: "string", description: "What type of content this is: sermon, announcement, worship, testimony, prayer, logistics, mixed" },
              title: { type: "string", description: "The extracted sermon title (clean, human-readable, in Spanish). If not a sermon, describe what it is." },
              date: { type: "string", description: "Date found in document in format 'DD Mon YYYY' (e.g. '15 Mar 2024'). Use Spanish month abbreviations: Ene,Feb,Mar,Abr,May,Jun,Jul,Ago,Sep,Oct,Nov,Dic. Return empty string if no date found." },
              series: { type: "string", description: "Series name if detected (e.g. 'Celebración al Rey en Vivo', 'Caminando en Su Palabra'). Empty if none." },
              reason: { type: "string", description: "Brief explanation of why you classified it this way" }
            }
          }
        });

        if (!analysis || !analysis.is_sermon) {
          results.push({
            url, filename,
            status: "skipped",
            reason: `Not a sermon: ${analysis?.content_type || 'unknown'} — ${analysis?.reason || ''}`,
            title: analysis?.title || filename,
            content_type: analysis?.content_type
          });
          continue;
        }

        // It's a sermon — check for duplicates
        const title = analysis.title || filename;
        const date = analysis.date || null;
        const series = analysis.series || "";

        // Check duplicates by pdf_url
        const existingByUrl = await base44.asServiceRole.entities.Sermon.filter({ pdf_url: url });
        if (existingByUrl.length > 0) {
          results.push({ url, filename, status: "skipped", reason: "already exists (same PDF URL)", title });
          continue;
        }

        if (dryRun) {
          results.push({ url, filename, status: "would_create", title, date, series, content_type: analysis.content_type, confidence: analysis.confidence });
          continue;
        }

        // Create the sermon record
        const sermonData = {
          title,
          speaker: speakerName,
          date: date || undefined,
          series: series || undefined,
          category: "Mensaje",
          pdf_url: url
        };

        const created = await base44.asServiceRole.entities.Sermon.create(sermonData);
        results.push({
          url, filename,
          status: "created",
          id: created.id,
          title,
          date,
          series,
          confidence: analysis.confidence
        });

      } catch (err) {
        results.push({ url, filename, status: "error", reason: err.message });
      }

      // Small delay between files to avoid rate limiting
      if (i < fileUrls.length - 1) {
        await new Promise(r => setTimeout(r, 500));
      }
    }

    const created = results.filter(r => r.status === "created").length;
    const skipped = results.filter(r => r.status === "skipped").length;
    const wouldCreate = results.filter(r => r.status === "would_create").length;
    const errors = results.filter(r => r.status === "error").length;

    return Response.json({
      success: true,
      total: fileUrls.length,
      created,
      skipped,
      would_create: wouldCreate,
      errors,
      results
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});