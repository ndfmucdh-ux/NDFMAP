import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { speaker_filter = 'Rafael' } = body;

    let allSermons = [];
    const batch1 = await base44.asServiceRole.entities.Sermon.list('-created_date', 500);
    allSermons = [...batch1];
    if (batch1.length === 500) {
      const batch2 = await base44.asServiceRole.entities.Sermon.list('created_date', 500);
      const ids = new Set(allSermons.map(s => s.id));
      batch2.forEach(s => { if (!ids.has(s.id)) allSermons.push(s); });
    }

    const filtered = speaker_filter
      ? allSermons.filter(s => s.speaker?.toLowerCase().includes(speaker_filter.toLowerCase()))
      : allSermons;

    const exportData = filtered.map(s => ({
      title: s.title, speaker: s.speaker, series: s.series, date: s.date,
      duration: s.duration, category: s.category, thumbnail: s.thumbnail,
      video_url: s.video_url, audio_url: s.audio_url,
      apple_podcast_url: s.apple_podcast_url, spotify_url: s.spotify_url,
      ai_summary: s.ai_summary, key_takeaways: s.key_takeaways,
      pdf_url: s.pdf_url, featured: s.featured, network: s.network,
    }));

    return new Response(JSON.stringify({ success: true, count: exportData.length, sermons: exportData }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});