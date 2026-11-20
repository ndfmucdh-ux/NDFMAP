import { PRESET_PLANS } from '@/data/audiencePlansRaw';

const THEME_BY_AUDIENCE = { men: 'Hombres', women: 'Mujeres', youth: 'Jóvenes', marriage: 'Matrimonio', new_believer: 'Nuevo Creyente' };
const AUDIENCES = ['men', 'women', 'youth', 'kids', 'marriage', 'new_believer'];

/** Veritas audience plans in the same shape as the built-in reading plans. */
export const AUDIENCE_PLANS = PRESET_PLANS.map((p, i) => ({
  id: `aud-${i}`,
  title: p.titleEs || p.title,
  category: THEME_BY_AUDIENCE[p.category] || 'Fe',
  audience: AUDIENCES.includes(p.category) ? p.category : null,
  lang: p.lang,
  duration_days: p.days.length,
  difficulty: 'Principiante',
  points_reward: 100,
  badge_name: '',
  participants_count: 0,
  image_url: p.photo,
  description: p.description,
  content: p.days.map((d) => `### Día ${d.day} — ${d.title}\n\n**Lectura:** ${d.verses.join(', ')}\n\n${d.devotional}`).join('\n\n'),
}));