import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/context/LanguageContext';

/**
 * Short, theme-aligned explanation for every verse referenced in a plan day.
 * Generated once per plan/day/language and cached locally so re-reads are instant.
 */
export default function PlanVerseInsights({ plan, day, content }) {
  const { lang } = useLanguage();
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(false);
  const cacheKey = `plan_verse_insights_v2_${plan.id}_${day}_${lang}`;
  const [reflection, setReflection] = useState('');

  useEffect(() => {
    let active = true;
    setItems(null);
    setReflection('');
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try { const c = JSON.parse(cached); setItems(c.verses); setReflection(c.reflection || ''); return; } catch { /* regenerate below */ }
    }
    if (!content) return;
    setLoading(true);
    base44.integrations.Core.InvokeLLM({
      prompt: `You are writing for a church reading plan called "${plan.title}" (theme/category: ${plan.category}. Goal: ${plan.description}).
Below is the content for day ${day}. Find every Bible verse or passage reference in it.
First write "reflection": a short spiritual explanation of today's main verse and reading (80-120 words), pastoral and practical.
Then, for each reference, write ONE compelling sentence (max 28 words) explaining the verse in light of this plan's theme — devotional, warm, concrete, never generic.
MANDATORY RULES: Always call God "the Father" ("el Padre"). Always call the Bible "the Holy Scriptures" ("las Sagradas Escrituras"), never "Bible". Ground every explanation in spiritual fatherhood (the Father, our identity as sons and daughters, the apostolic house) and in Apostolic and Prophetic church teaching (apostolic order, prophetic revelation, building the Kingdom, serving in the house).
Write in ${lang === 'en' ? 'English' : 'Spanish'}. Maximum 12 references.

DAY CONTENT:
${String(content).slice(0, 4000)}`,
      response_json_schema: {
        type: 'object',
        properties: {
          reflection: { type: 'string' },
          verses: {
            type: 'array',
            items: {
              type: 'object',
              properties: { reference: { type: 'string' }, explanation: { type: 'string' } },
            },
          },
        },
      },
    }).then(res => {
      if (!active) return;
      const verses = (res?.verses || []).filter(v => v?.reference && v?.explanation);
      setItems(verses);
      setReflection(res?.reflection || '');
      if (verses.length || res?.reflection) localStorage.setItem(cacheKey, JSON.stringify({ verses, reflection: res?.reflection || '' }));
    }).catch(() => { if (active) setItems([]); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [cacheKey, content]);

  if (loading) {
    return <p role="status" className="mt-6 font-sans text-[12px] text-white/50">
      {lang === 'en' ? 'Preparing the verse insights…' : 'Preparando la explicación de los versículos…'}
    </p>;
  }
  if (!items?.length && !reflection) return null;

  return (
    <>
    {reflection && (
      <section className="mt-8 rounded-2xl border border-calm-line bg-calm-paper p-5">
        <h4 className="mb-3 font-body text-xs font-semibold uppercase tracking-widest text-calm-sage">{lang === 'en' ? 'Reflection for today' : 'Reflexión del día'}</h4>
        <p className="font-body text-[15px] leading-relaxed text-calm-ink">{reflection}</p>
      </section>
    )}
    {items?.length > 0 && <section className="mt-6 rounded-2xl border border-ndfm-gold/20 bg-ndfm-gold/5 p-5">
      <h4 className="mb-4 flex items-center gap-2 font-sans text-[11px] font-black uppercase tracking-[2px] text-ndfm-gold">
        <Sparkles size={14} aria-hidden="true" />
        {lang === 'en' ? 'Verse by verse' : 'Versículo por versículo'}
      </h4>
      <ul className="space-y-3">
        {items.map(item => (
          <li key={item.reference} className="rounded-xl border border-white/8 bg-white/5 px-4 py-3">
            <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-ndfm-gold">{item.reference}</p>
            <p className="mt-1 font-serif text-[13px] leading-relaxed text-white/80">{item.explanation}</p>
          </li>
        ))}
      </ul>
    </section>}
    </>
  );
}