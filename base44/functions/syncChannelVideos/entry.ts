import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const API = 'https://www.googleapis.com/youtube/v3';
const ADMIN_ROLES = ['admin', 'master_admin', 'super_admin'];

async function yt(token, path) {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) });
  const json = await res.json();
  if (!res.ok) {
    const reason = json?.error?.errors?.[0]?.reason || '';
    const err = new Error(/quota|LimitExceeded/i.test(reason) ? 'No está disponible ahora, inténtalo más tarde.' : json?.error?.message || 'Error del canal');
    err.status = 502;
    throw err;
  }
  return json;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const supers = (secrets.get('SUPER_ADMIN_EMAILS') || '').split(',').map((s) => s.trim().toLowerCase());
    if (!ADMIN_ROLES.includes(user.role) && !supers.includes(String(user.email).toLowerCase())) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('youtube');
    const channel = await yt(accessToken, '/channels?part=contentDetails&mine=true');
    const uploads = channel.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploads) return Response.json({ error: 'Canal no encontrado' }, { status: 404 });

    // Latest 50 uploads, then stats for all of them in one call.
    const list = await yt(accessToken, `/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${uploads}`);
    const ids = (list.items || []).map((i) => i.contentDetails.videoId);
    if (!ids.length) return Response.json({ created: 0, updated: 0 });
    const details = await yt(accessToken, `/videos?part=snippet,statistics,contentDetails,status&id=${ids.join(',')}`);

    const existing = (await base44.asServiceRole.entities.ChannelVideo.filter({ video_id: { $in: ids } }, { limit: 100 })).items;
    const byVideo = Object.fromEntries(existing.map((r) => [r.video_id, r]));
    const toCreate = [];
    const toUpdate = [];
    for (const v of details.items || []) {
      if (v.status?.privacyStatus !== 'public') continue;
      const t = v.snippet.thumbnails || {};
      const record = {
        video_id: v.id,
        title: v.snippet.title,
        description: (v.snippet.description || '').slice(0, 2000),
        thumbnail_url: (t.maxres || t.high || t.medium || t.default || {}).url || '',
        published_at: v.snippet.publishedAt,
        views: Number(v.statistics?.viewCount || 0),
        likes: Number(v.statistics?.likeCount || 0),
        comments: Number(v.statistics?.commentCount || 0),
        duration: v.contentDetails?.duration || '',
      };
      if (byVideo[v.id]) toUpdate.push({ id: byVideo[v.id].id, ...record });
      else toCreate.push(record);
    }
    if (toCreate.length) await base44.asServiceRole.entities.ChannelVideo.bulkCreate(toCreate);
    if (toUpdate.length) await base44.asServiceRole.entities.ChannelVideo.bulkUpdate(toUpdate);
    return Response.json({ created: toCreate.length, updated: toUpdate.length });
  } catch (error) {
    console.error('syncChannelVideos error', error);
    return Response.json({ error: error.message }, { status: error.status || 500 });
  }
}