import { Suspense, useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import SpaceSearchButton from '@/components/remodel/SpaceSearchButton';
import { EmbeddedSpaceContext } from '@/components/remodel/EmbeddedSpaceContext';
import { useLanguage } from '@/context/LanguageContext';

export default function WorkspacePage({ title, titleEn, description, descriptionEn, tabs, defaultArea, image, eyebrow, eyebrowEn }) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const rememberedArea = sessionStorage.getItem(`awaken-area:${pathname}`);
  const { lang, t } = useLanguage();
  const localizedTabs = tabs.map(tab => ({ ...tab, label: lang === 'en' ? tab.labelEn || tab.label : tab.label, description: lang === 'en' ? tab.descriptionEn || tab.description : tab.description }));
  const selected = localizedTabs.find(tab => tab.id === params.get('area')) || localizedTabs.find(tab => tab.id === (defaultArea || rememberedArea)) || localizedTabs[0];
  useEffect(() => { sessionStorage.setItem(`awaken-area:${pathname}`, selected.id); }, [pathname, selected.id]);
  const localizedTitle = lang === 'en' ? titleEn || title : title;
  const Panel = selected.component;
  const href = tab => {
    const next = new URLSearchParams(params);
    ['id', 'sermon', 'serie', 'search', 'book', 'chapter', 'evento', 'evento_id', 'cat'].forEach(key => next.delete(key));
    next.set('area', tab.id);
    return '?' + next.toString();
  };
  return <SpaceFrame title={title} titleEn={titleEn} description={description} descriptionEn={descriptionEn} image={image} eyebrow={eyebrow} eyebrowEn={eyebrowEn}>
    <div className="max-w-6xl mx-auto px-5 lg:px-10">
      <nav aria-label={`${localizedTitle}: ${t('common.explore')}`} className="space-tabs flex gap-6 overflow-x-auto border-b border-calm-line">
        {localizedTabs.map(tab => <Link key={tab.id} to={href(tab)} aria-current={selected.id === tab.id ? 'page' : undefined} className={`inline-flex items-center justify-center min-h-12 shrink-0 border-b-2 px-1 font-cinzel text-[13px] tracking-wide transition-colors ${selected.id === tab.id ? 'border-calm-gold text-calm-gold font-semibold' : 'border-transparent text-calm-muted hover:text-calm-ink'}`}>{tab.label}</Link>)}
        <SpaceSearchButton />
      </nav>
      <p className="text-calm-muted text-sm py-5">{selected.description}</p>
    </div>
    <section aria-label={selected.label} className={selected.id === 'biblia' ? 'embedded-bible pb-10' : 'embedded-space pb-10'}>
      <EmbeddedSpaceContext.Provider value={true}>
        <Suspense fallback={<div role="status" className="max-w-5xl mx-auto px-6 py-12 text-calm-muted">{t('common.loading')} {selected.label.toLocaleLowerCase(lang)}…</div>}>
          <Panel key={`${selected.id}:${params.toString()}`} />
        </Suspense>
      </EmbeddedSpaceContext.Provider>
    </section>
  </SpaceFrame>;
}