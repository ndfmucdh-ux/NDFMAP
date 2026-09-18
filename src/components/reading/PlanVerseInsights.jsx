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
  const cacheKey = `plan_verse_insights_${plan.id}_${day}_${lang}`;

  useEffect(() => {
    let active = true;
    setItems(null);
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try { setItems(JSON.parse(cached)); return; } catch { /* regenerate below */ }
    }
    if (!content) return;
    setLoading(true);
    base44.integrations.Core.InvokeLLM({
      prompt: `You are writing for a church reading plan called "${plan.title}" (theme/category: ${plan.category}. Goal: ${plan.description}).
Below is the content for day ${day}. Find every Bible verse or passage reference in it.
For each reference, write ONE compelling sentence (max 28 words) that explains the verse specifically in light of this plan's theme — devotional, warm, concrete, never generic. Address God as "Padre".
Write in ${lang === 'en' ? 'English' : 'Spanish'}. Maximum 12 references.

DAY CONTENT:
${String(content).slice(0, 4000)}`,
      response_json_schema: {
        type: 'object',
        properties: {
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
      if (verses.length) localStorage.setItem(cacheKey, JSON.stringify(verses));
    }).catch(() => { if (active) setItems([]); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [cacheKey, content]);

  if (loading) {
    return <p role="status" className="mt-6 font-sans text-[12px] text-white/50">
      {lang === 'en' ? 'Preparing the verse insights…' : 'Preparando la explicación de los versículos…'}
    </p>;
  }
  if (!items?.length) return null;

  return (
    <section className="mt-8 rounded-2xl border border-ndfm-gold/20 bg-ndfm-gold/5 p-5">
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
    </section>
  );
}