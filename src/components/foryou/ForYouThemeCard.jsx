import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, Check, HeartHandshake } from 'lucide-react';
import ForYouActionButton from '@/components/foryou/ForYouActionButton';
import { savePrayerAbout } from '@/components/foryou/forYouActions';
import useTx from '@/components/conectar/useTx';
import { useLanguage } from '@/context/LanguageContext';
import { localRef, readHref, photoUrl } from '@/components/foryou/forYouUtils';

const GOLD = '#d9b77e';

function PassageLinks({ refs, lang }) {
  return (
    <div className="space-y-1.5">
      {refs.map((ref) => (
        <Link key={ref} to={readHref(ref)} className="flex min-h-11 items-center gap-2.5 rounded-xl bg-white/10 px-3">
          <BookOpen className="h-4 w-4 shrink-0" style={{ color: GOLD }} />
          <span className="min-w-0 flex-1 truncate font-cinzel text-sm text-white">{localRef(ref, lang)}</span>
          <ChevronRight className="h-4 w-4 text-white/50" />
        </Link>
      ))}
    </div>
  );
}

/** One study theme: a dark photo card that opens into reflection, practice and passages. */
export default function ForYouThemeCard({ theme, copy, isOpen, isDone, onToggle, onDone }) {
  const tx = useTx();
  const { lang } = useLanguage();
  const [label, desc, reflection, practice] = copy;
  const Icon = theme.icon;
  const eyebrow = 'text-[11px] uppercase tracking-[0.16em]';
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#141414] text-white shadow-soft">
      {photoUrl(theme.photo) && <img src={photoUrl(theme.photo)} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ filter: 'grayscale(1) contrast(1.05)' }} />}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(10,10,10,0.72), rgba(10,10,10,0.86))' }} />
      <div className="relative">
        <button type="button" onClick={onToggle} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-4 text-left">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/35" style={{ border: `1px solid ${GOLD}` }}><Icon className="h-5 w-5" strokeWidth={1.5} style={{ color: GOLD }} /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-cinzel text-base font-semibold leading-tight">{label}</span>
            <span className="mt-0.5 block text-xs text-white/75">{desc}</span>
          </span>
          {isDone && <span className="flex h-6 w-6 items-center justify-center rounded-full text-[#141414]" style={{ background: GOLD }}><Check className="h-3.5 w-3.5" /></span>}
          <ChevronRight className={`h-4 w-4 shrink-0 text-white/60 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        </button>
        {isOpen && (
          <div className="space-y-3 px-4 pb-4">
            <div><p className={eyebrow} style={{ color: GOLD }}>{tx('Reflexión', 'Reflection')}</p><p className="mt-1 text-sm leading-relaxed text-white/90">{reflection}</p></div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3"><p className={eyebrow} style={{ color: GOLD }}>{tx('Para practicar', 'Practice')}</p><p className="mt-1 text-sm leading-snug">{practice}</p></div>
            <div><p className={`${eyebrow} mb-1.5`} style={{ color: GOLD }}>{tx('Pasajes', 'Passages')}</p><PassageLinks refs={theme.verses} lang={lang} /></div>
            {theme.cross?.length > 0 && <div><p className={`${eyebrow} mb-1.5`} style={{ color: GOLD }}>{tx('Referencias cruzadas', 'Cross references')}</p><PassageLinks refs={theme.cross} lang={lang} /></div>}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onDone} aria-pressed={isDone} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full font-cinzel text-xs font-semibold" style={isDone ? { background: GOLD, color: '#141414' } : { border: `1px solid ${GOLD}`, color: GOLD }}>
                <Check className="h-4 w-4" /> {isDone ? tx('Completado', 'Done') : tx('Marcar como hecho', 'Mark as done')}
              </button>
              <ForYouActionButton
                action={() => savePrayerAbout(label, theme.verses[0], localRef(theme.verses[0], lang), tx('Señor, ayúdame a vivir esto', 'Lord, help me live this out'))}
                doneMessage={tx('Guardado en tu diario de oración', 'Saved to your prayer journal')}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white/15 font-cinzel text-xs font-semibold text-white">
                <HeartHandshake className="h-4 w-4" /> {tx('Orar sobre esto', 'Pray about this')}
              </ForYouActionButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}