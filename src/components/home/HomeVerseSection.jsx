import { Link } from 'react-router-dom';
import { Sun, ChevronRight, BookOpen, Map, Heart, Leaf, Share2 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { getTodayVerse } from '@/components/bible/VerseOfTheDay';
import useTx from '@/components/conectar/useTx';
import { verseLinkFromRef } from '@/lib/verseLink';
import { CARD, PHOTO, SHADE } from './veritasCard';

const TILES = [
  { to: '/crecer?area=biblia', icon: BookOpen, es: ['Lectura de hoy', 'Continúa con propósito.'], en: ['Today’s reading', 'Continue with purpose.'], img: 'https://images.unsplash.com/photo-1559386484-97dfc0e15539?w=800&q=70' },
  { to: '/crecer?area=planes', icon: Map, es: ['Planes', 'Profundiza en Su Palabra.'], en: ['Plans', 'Grow deeper in His Word.'], img: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=70' },
  { to: '/oracion', icon: Heart, es: ['Oración', 'Habla con Dios de todo.'], en: ['Prayer', 'Talk to God about anything.'], img: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=800&q=70' },
];

/** Veritas-style home entry: greeting, verse of the day on a black-and-white photo, and three photo tiles. */
export default function HomeVerseSection() {
  const { user } = useAuth();
  const tx = useTx();
  const verse = getTodayVerse();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? tx('Buenos días,', 'Good morning,') : hour < 19 ? tx('Buenas tardes,', 'Good afternoon,') : tx('Buenas noches,', 'Good evening,');
  const name = user?.full_name?.split(' ')[0] || tx('Amado(a)', 'Beloved');
  const share = () => {
    const text = `“${verse.text}” — ${verse.ref}`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else navigator.clipboard?.writeText(text);
  };
  return (
    <section aria-label={tx('Tu día en la Palabra', 'Your day in the Word')} className="mx-auto max-w-4xl px-5 py-8 lg:px-10">
      <h2 className="font-display text-4xl font-medium normal-case leading-[1.05] tracking-normal text-calm-ink sm:text-5xl">{greeting}<br /><span className="inline-flex items-center gap-2 text-calm-gold">{name}<Leaf size={20} className="opacity-70" /></span></h2>
      <p className="mt-3 font-body text-base text-calm-muted">{tx('Gracia y paz para ti.', 'Grace and peace to you.')}</p>

      <article className={`${CARD} mt-6 rounded-3xl text-center`}>
        <img src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=70" alt="" className={`${PHOTO} animate-ken-burns motion-reduce:animate-none`} />
        <div className={SHADE} />
        <div className="relative px-6 py-8 sm:px-12 sm:py-12">
          <p className="inline-flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E8E0D0]"><Sun size={15} className="text-[#D9B972]" />{tx('Versículo del día', 'Verse of the day')}</p>
          <p className="mt-5 font-display text-2xl leading-snug text-[#FAF5EB] sm:text-4xl">{verse.text}</p>
          <div className="mx-auto mt-6 flex max-w-sm items-center gap-3" aria-hidden="true"><span className="h-px flex-1 bg-[#D9B972]/60" /><span className="font-display text-lg text-[#D9B972]">{verse.ref}</span><span className="h-px flex-1 bg-[#D9B972]/60" /></div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link to={verseLinkFromRef(verse.ref)} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#D9B972] px-6 font-body text-sm font-medium text-[#F0DFB0] hover:bg-[#D9B972]/15">{tx('Leer más', 'Read more')}<ChevronRight size={16} /></Link>
            <button onClick={share} aria-label={tx('Compartir', 'Share')} className="flex h-11 w-11 items-center justify-center rounded-full text-[#E8E0D0] hover:text-[#D9B972]"><Share2 size={16} /></button>
          </div>
        </div>
      </article>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TILES.map(({ to, icon: Icon, es, en, img }) => { const [title, sub] = tx(es, en); return (
          <Link key={to} to={to} className={`${CARD} min-h-[8.5rem] p-4`}>
            <img src={img} alt="" loading="lazy" className={PHOTO} />
            <div className={SHADE} />
            <div className="relative flex h-full min-h-[6.5rem] flex-col justify-between">
              <div><p className="font-display text-xl text-[#FAF5EB]">{title}</p><p className="mt-0.5 font-body text-[13px] text-[#E8E0D0]">{sub}</p></div>
              <div className="flex items-end justify-between"><ChevronRight size={18} className="text-[#D9B972]" /><Icon size={38} strokeWidth={1.2} className="text-[#D9B972]/80" /></div>
            </div>
          </Link>
        ); })}
      </div>
    </section>
  );
}