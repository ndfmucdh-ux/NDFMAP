import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const YV_BASE = 'https://api.youversion.com/v1';
const API_KEY = Deno.env.get('YOUVERSION_API_KEY');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, versionId, passageId, languageRanges } = await req.json();

    const headers = {
      'X-YVP-App-Key': API_KEY,
      'Accept': 'application/json',
    };

    // List available Bible versions
    if (action === 'listBibles') {
      const langs = languageRanges || ['es', 'en'];
      const params = new URLSearchParams();
      langs.forEach(l => params.append('language_ranges[]', l));
      params.set('page_size', '99');

      const res = await fetch(`${YV_BASE}/bibles?${params}`, { headers });
      if (!res.ok) {
        console.error('YV listBibles error:', res.status, await res.text());
        return Response.json({ error: 'Failed to fetch bibles' }, { status: res.status });
      }
      const data = await res.json();
      return Response.json(data);
    }

    // Get passage text
    if (action === 'getPassage') {
      if (!versionId || !passageId) {
        return Response.json({ error: 'versionId and passageId required' }, { status: 400 });
      }
      const res = await fetch(`${YV_BASE}/bibles/${versionId}/passages/${passageId}?format=text`, { headers });
      if (!res.ok) {
        console.error('YV getPassage error:', res.status, await res.text());
        return Response.json({ error: 'Failed to fetch passage' }, { status: res.status });
      }
      const data = await res.json();
      return Response.json(data);
    }

    // Get full chapter (all verses)
    if (action === 'getChapter') {
      if (!versionId || !passageId) {
        return Response.json({ error: 'versionId and passageId required' }, { status: 400 });
      }
      // passageId = e.g. "GEN.1" for Genesis chapter 1
      const res = await fetch(`${YV_BASE}/bibles/${versionId}/passages/${passageId}?format=text&include_headings=false&include_notes=false`, { headers });
      if (!res.ok) {
        console.error('YV getChapter error:', res.status, await res.text());
        return Response.json({ error: 'Failed to fetch chapter' }, { status: res.status });
      }
      const data = await res.json();
      return Response.json(data);
    }

    // Get books index for a Bible version
    if (action === 'getIndex') {
      if (!versionId) {
        return Response.json({ error: 'versionId required' }, { status: 400 });
      }
      const res = await fetch(`${YV_BASE}/bibles/${versionId}/index`, { headers });
      if (!res.ok) {
        console.error('YV getIndex error:', res.status, await res.text());
        return Response.json({ error: 'Failed to fetch index' }, { status: res.status });
      }
      const data = await res.json();
      return Response.json(data);
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('youversionBible error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});