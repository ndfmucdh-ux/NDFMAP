/** "PT1H2M3S" → "1:02:03" */
export function formatDuration(iso = '') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '';
  const [h, min, s] = [m[1], m[2], m[3]].map((n) => parseInt(n || '0', 10));
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(min)}:${pad(s)}` : `${min}:${pad(s)}`;
}

export const formatCount = (n = 0) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n));
export const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;