import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/**
 * Batch text translator powered by AI.
 * Receives an array of Spanish strings + a target language ("en" | "pt")
 * and returns an array of translations in the SAME order.
 *
 * Results are cached in the TranslationCache entity (service role) so the
 * same string is never translated twice — keeping it fast and cheap.
 */
Deno.serve(async (req) => {
  try {
    // Public: the UI layer translates visible labels for guests too.
    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => null);
    const { texts, target } = body || {};

    if (!Array.isArray(texts) || texts.length === 0) {
      return Response.json({ translations: [] });
    }
    if (target !== 'en' && target !== 'pt') {
      return Response.json({ translations: texts });
    }
    // Cap input batch size & per-item length to prevent LLM billing abuse
    const boundedTexts = texts.slice(0, 60).map((t) => String(t ?? '').slice(0, 1200));
    const unique = [...new Set(boundedTexts.map((t) => t.trim()).filter(Boolean))];

    // 1) Look up cache for these strings
    const cacheRows = await base44.asServiceRole.entities.TranslationCache.filter({
      target_lang: target,
      source_text: { $in: unique },
    }, undefined, 500);
    const cacheMap = {};
    for (const row of cacheRows) cacheMap[row.source_text] = row.translated_text;

    // 2) Find what still needs translating
    const missing = unique.filter((t) => !(t in cacheMap));

    if (missing.length > 0) {
      const langName = target === 'en' ? 'English' : 'Brazilian Portuguese';

      // Translate in chunks to keep prompts manageable
      const CHUNK = 40;
      for (let i = 0; i < missing.length; i += CHUNK) {
        const slice = missing.slice(i, i + CHUNK);
        const numbered = slice.map((t, idx) => `${idx + 1}. ${t}`).join('\n');

        const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt:
            `You are a professional UI translator for a church/faith mobile app. ` +
            `Translate each numbered line from Spanish to ${langName}. ` +
            `Short lines are buttons/labels/headings: keep them natural and concise. ` +
            `Longer lines are devotional or Bible text: translate them faithfully and completely, never summarize. ` +
            `Preserve emojis, numbers, names of people, and brand names (NDFM, UCDH, FCD) unchanged. ` +
            `Do NOT add explanations. Return ONLY a JSON array of strings in the exact same order.\n\n${numbered}`,
          response_json_schema: {
            type: 'object',
            properties: {
              translations: { type: 'array', items: { type: 'string' } },
            },
          },
        });

        const out = res?.translations || [];
        const rowsToCreate = [];
        slice.forEach((src, idx) => {
          const translated = out[idx] || src;
          cacheMap[src] = translated;
          rowsToCreate.push({ source_text: src, target_lang: target, translated_text: translated });
        });
        // Persist to cache (best-effort)
        try {
          await base44.asServiceRole.entities.TranslationCache.bulkCreate(rowsToCreate);
        } catch (_) { /* ignore cache write errors */ }
      }
    }

    // 3) Map back to original input order
    const translations = boundedTexts.map((t) => {
      const key = t.trim();
      return cacheMap[key] || t;
    });

    return Response.json({ translations });
  } catch (error) {
    console.error('translateBatch error:', error?.message || error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});