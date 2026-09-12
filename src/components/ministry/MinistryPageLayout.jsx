import SpaceFrame from '@/components/remodel/SpaceFrame';
import { EmbeddedSpaceContext } from '@/components/remodel/EmbeddedSpaceContext';
import MinistryInterestForm from '@/components/ministry/MinistryInterestForm';
import MinistryPrayerWall from '@/components/ministry/MinistryPrayerWall';
import MinistryMediaLibrary from '@/components/ministry/MinistryMediaLibrary';
import MinistryDailyQuest from '@/components/ministry/MinistryDailyQuest';
import MinistryBadges from '@/components/ministry/MinistryBadges';
import MinistryQuickActions from '@/components/ministry/MinistryQuickActions';
import MinistryProgressPanel from '@/components/MinistryProgressPanel';
import { ministryIdentity } from '@/components/ministry/ministryCatalog';
import { useTenant } from '@/context/TenantContext';
import { useLanguage } from '@/context/LanguageContext';

export default function MinistryPageLayout({ config: c }) {
  const identity = ministryIdentity(c.id);
  const { currentCampus } = useTenant();
  const { lang, t, getLocalizedField } = useLanguage();
  const title = identity?.name || c.title;
  const description = identity ? getLocalizedField(identity, 'description') : getLocalizedField(c, 'subtitle');
  const eyebrow = identity ? getLocalizedField(identity, 'ages') : getLocalizedField(c, 'tag');
  const pillars = c.pillars.map(item => ({ ...item, title: getLocalizedField(item, 'title'), desc: getLocalizedField(item, 'desc') }));
  const quest = { ...c.quest, title: getLocalizedField(c.quest, 'title'), description: getLocalizedField(c.quest, 'description') };
  return <SpaceFrame title={title} eyebrow={eyebrow} description={description}>
    <div className="max-w-6xl mx-auto px-5 lg:px-10 pb-12 space-y-10">
      {identity?.logo && <img src={identity.logo} alt={title} className="max-w-md w-full max-h-80 object-contain rounded-2xl bg-calm-ink" onError={event => { event.currentTarget.hidden = true; }} />}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{pillars.map(item => <article key={item.title} className="rounded-2xl border border-calm-line bg-calm-paper p-6"><item.icon size={22} strokeWidth={1.5} className="text-calm-sage mb-4" /><h2 className="font-display text-2xl">{item.title}</h2><p className="text-calm-muted text-sm leading-relaxed mt-2">{item.desc}</p></article>)}</div>
      {currentCampus && <p className="text-sm text-calm-muted border-t border-calm-line pt-5">{t('common.campus')}: {currentCampus.name}{currentCampus.pastor_name ? ` · ${currentCampus.pastor_name}` : ''}</p>}
      <div className="max-w-2xl"><MinistryInterestForm config={c} identity={identity} /></div>
      <EmbeddedSpaceContext.Provider value={true}>
        <div className="embedded-space space-y-4">
          {c.sections?.map((Section, i) => <Section key={i} />)}
          <details className="border border-calm-line rounded-2xl p-5"><summary className="cursor-pointer font-display text-2xl min-h-11">{lang === 'en' ? 'Ministry prayer' : 'Oración del ministerio'}</summary><MinistryPrayerWall ministryId={c.id} accentText="text-calm-sage" accentBg="bg-calm-sand" accentBorder="border-calm-line" accentGlow="transparent" /></details>
          <details className="border border-calm-line rounded-2xl p-5"><summary className="cursor-pointer font-display text-2xl min-h-11">{lang === 'en' ? 'Resources and gatherings' : 'Recursos y encuentros'}</summary><MinistryMediaLibrary ministryId={c.id} accentText="text-calm-sage" accentBg="bg-calm-sand" accentBorder="border-calm-line" /><MinistryQuickActions title={`${lang === 'en' ? 'Connect with' : 'Conecta con'} ${title}`} actions={c.quickActions} /></details>
          <details className="border border-calm-line rounded-2xl p-5"><summary className="cursor-pointer font-display text-2xl min-h-11">{lang === 'en' ? 'My journey and progress' : 'Mi camino y progreso'}</summary><MinistryDailyQuest ministryId={quest.id} questTitle={quest.title} questDescription={quest.description} xpReward={quest.xp} /><MinistryBadges ministryType={c.badgeType} /><MinistryProgressPanel ministryId={c.pageId} categoryName={c.progressCategory} title={`${lang === 'en' ? 'My progress' : 'Mi progreso'} · ${title}`} /></details>
        </div>
      </EmbeddedSpaceContext.Provider>
    </div>
  </SpaceFrame>;
}