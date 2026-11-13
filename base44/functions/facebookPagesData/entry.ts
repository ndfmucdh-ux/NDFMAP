import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireStaff } from '../../shared/adminAccess.ts';

const GRAPH = 'https://graph.facebook.com/v25.0';

async function fget(token, path) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`${GRAPH}${path}${sep}access_token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(20000) });
  const json = await res.json();
  if (!res.ok || json.error) { const e = new Error(json?.error?.message || 'Error de Facebook'); e.status = 502; throw e; }
  return json;
}

async function listPages(userToken) {
  const map = new Map();
  const direct = await fget(userToken, '/me/accounts?fields=id,name,access_token,fan_count,followers_count,picture{url},link&limit=100');
  (direct.data || []).forEach((p) => map.set(p.id, p));
  const biz = await fget(userToken, '/me/businesses?fields=id,name').catch(() => ({ data: [] }));
  for (const b of biz.data || []) {
    for (const edge of ['owned_pages', 'client_pages']) {
      const r = await fget(userToken, `/${b.id}/${edge}?fields=id,name,access_token,fan_count,followers_count,picture{url},link&limit=100`).catch(() => ({ data: [] }));
      (r.data || []).forEach((p) => map.set(p.id, { ...p, ...(map.get(p.id) || {}), business: b.name }));
    }
  }
  return [...map.values()];
}

const sumValues = (metric) => (metric?.values || []).reduce((s, v) => s + (typeof v.value === 'number' ? v.value : 0), 0);

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { error } = await requireStaff(base44);
    if (error) return error;

    const { action, pageId } = await req.json().catch(() => ({}));
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('facebook_pages');
    const pages = await listPages(accessToken);

    if (action === 'list') {
      return Response.json({ pages: pages.map((p) => ({ id: p.id, name: p.name.trim(), followers: p.followers_count ?? p.fan_count ?? 0, picture: p.picture?.data?.url || '', link: p.link || '' })) });
    }

    const page = action === 'detail' && pages.find((p) => p.id === pageId);
    if (!page?.access_token) return Response.json({ error: 'Página no encontrada' }, { status: 404 });
    const token = page.access_token;

    const until = Math.floor(Date.now() / 1000);
    const since = until - 28 * 86400;
    const [insights, posts] = await Promise.all([
      fget(token, `/${page.id}/insights?metric=page_media_view,page_total_media_view_unique,page_post_engagements,page_views_total&period=day&since=${since}&until=${until}`).catch((e) => { console.error('insights', e.message); return { data: [] }; }),
      fget(token, `/${page.id}/posts?fields=id,message,created_time,permalink_url,full_picture,shares&limit=10`),
    ]);

    const byName = Object.fromEntries((insights.data || []).map((m) => [m.name, m]));
    const viewsDaily = (byName.page_media_view?.values || []).map((v) => ({ date: v.end_time?.slice(0, 10), value: typeof v.value === 'number' ? v.value : 0 }));

    return Response.json({
      name: page.name.trim(),
      followers: page.followers_count ?? page.fan_count ?? 0,
      link: page.link || '',
      totals: {
        views: sumValues(byName.page_media_view),
        reach: sumValues(byName.page_total_media_view_unique),
        engagements: sumValues(byName.page_post_engagements),
        pageViews: sumValues(byName.page_views_total),
      },
      viewsDaily,
      posts: (posts.data || []).map((p) => ({
        id: p.id, message: p.message || '', date: p.created_time, link: p.permalink_url, image: p.full_picture || '',
        shares: p.shares?.count || 0,
      })),
    });
  } catch (error) {
    console.error('facebookPagesData error', error);
    return Response.json({ error: error.message }, { status: error.status || 500 });
  }
}