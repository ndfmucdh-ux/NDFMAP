import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import useTx from '@/components/conectar/useTx';
import { useLanguage } from '@/context/LanguageContext';
import { localRef } from '@/components/foryou/forYouUtils';
import { CATEGORY_VERSES } from '@/data/discoverVerses';
import PlanAudienceChips from '@/components/plans/PlanAudienceChips';
import DiscoverVerseCard from '@/components/discover/DiscoverVerseCard';
import DiscoverReflection from '@/components/discover/DiscoverReflection';

/** Curated verses by audience, with an AI reflection and a link into the reader. */
export default function Descubrir() {
  const tx = useTx();
  const { lang } = useLanguage();
  const [audience, setAudience] = useState(() => new URLSearchParams(window.location.search).get('category') || 'all');
  const [active, setActive] = useState(null);
  const [reflection, setReflection] = useState(null);
  const [loading, setLoading] = useState(false);

  const verses = audience === 'all' ? CATEGORY_VERSES.general : (CATEGORY_VERSES[audience] || CATEGORY_VERSES.general);

  const openReflection = async (verse) => {
    setActive(verse);
    setReflection(null);
    setLoading(true);
    try {
      const data = await base44.integrations.Core.InvokeLLM({
        prompt: `Write a short, warm Christian devotional reflection in ${lang === 'en' ? 'English' : 'Spanish'} on ${verse.ref}: "${verse.text}". Keep the reflection under 120 words, add one practical application for today and a one-sentence prayer.`,
        response_json_schema: { type: 'object', properties: { title: { type: 'string' }, reflection: { type: 'string' }, application: { type: 'string' }, prayer: { type: 'string' } } },
      });
      setReflection(data);
    } catch {
      toast.error(tx('No se pudo preparar la reflexión', 'Could not prepare the reflection'));
      setActive(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-calm-bg px-4 pb-28 pt-6">
      <div className="mx-auto max-w-2xl space-y-4">
        <header>
          <h1 className="font-display text-4xl text-calm-ink">{tx('Descubrir', 'Discover')}</h1>
          <p className="mt-1 font-body text-sm text-calm-muted">{tx('Versículos seleccionados para cada etapa de tu vida.', 'Curated verses for every season of life.')}</p>
        </header>
        <PlanAudienceChips value={audience} onChange={setAudience} lang={lang} />
        <div className="space-y-2">
          {verses.map((v) => <DiscoverVerseCard key={v.ref} verse={v} lang={lang} tx={tx} onDevotional={openReflection} />)}
        </div>
      </div>
      <DiscoverReflection loading={loading} data={reflection} title={active ? localRef(active.ref, lang) : ''} tx={tx} onClose={() => { setActive(null); setReflection(null); }} />
    </div>
  );
}