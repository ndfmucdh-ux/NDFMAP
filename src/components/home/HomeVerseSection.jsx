import { Link } from 'react-router-dom';
import { Sun, ChevronRight, BookOpen, Map, Heart, Leaf } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { getTodayVerse } from '@/components/bible/VerseOfTheDay';
import useTx from '@/components/conectar/useTx';
import { verseLinkFromRef } from '@/lib/verseLink';

const TILES = [
  { to: '/crecer?area=biblia', icon: BookOpen, es: ['Lectura de hoy', 'Continúa con propósito.'], en: ['Today’s reading', 'Continue with purpose.'], img: 'https://images.unsplash.com/photo-1559386484-97dfc0e15539?w=800&q=70' },
  { to: '/crecer?area=planes', icon: Map, es: ['Planes', 'Profundiza en Su Palabra.'], en: ['Plans', 'Grow deeper in His Word.'], img: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=70' },
  { to: '/oracion', icon: Heart, es: ['Oración', 'Habla con Dios de todo.'], en: ['Prayer', 'Talk to God about anything.'], img: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=800&q=70' },
];

/** Veritas-style home entry: greeting, verse of the day on a photo, and three photo tiles. */
export default function HomeVerseSection() {
  const { user } = useAuth();
  const tx = useTx();
  const verse = getTodayVerse();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? tx('Buenos días,', 'Good morning,') : hour < 19 ? tx('Buenas tardes,', 'Good afternoon,') : tx('Buenas noches,', 'Good evening,');
  const name = user?.full_name?.split(' ')[0] || tx('Amado(a)', 'Beloved');
  return (
    <section aria-label={tx('Tu día en la Palabra', 'Your day in the Word')} className="mx-auto max-w-4xl px-5 py-8 lg:px-10">
      <h2 className="font-display text-4xl leading-[1.05] text-calm-ink sm:text-5xl">{greeting}<br /><span className="inline-flex items-center gap-2 text-calm-accent">{name}<Leaf size={22} className="text-calm-accent/70" /></span></h2>
      <p className="mt-3 font-body text-base text-calm-muted">{tx('Gracia y paz para ti.', 'Grace and peace to you.')}</p>

      <article className="relative mt-6 overflow-hidden rounded-3xl bg-[#1c1a18] text-center shadow-soft">
        <img src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=70" alt="" className="absolute inset-0 h-full w-full animate-ken-burns object-cover opacity-45 motion-reduce:animate-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1c1a18]/90 via-[#1c1a18]/50 to-[#1c1a18]/30" />
        <div className="relative animate-fade-up px-6 py-8 motion-reduce:animate-none sm:px-12 sm:py-12">
          <p className="inline-flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E8D9B5]"><Sun size={15} className="animate-pulse motion-reduce:animate-none" />{tx('Versículo del día', 'Verse of the day')}</p>
          <p className="mt-5 font-display text-2xl leading-snug text-[#FAF5EB] sm:text-4xl">{verse.text}</p>
          <div className="mx-auto mt-6 flex max-w-sm items-center gap-3" aria-hidden="true"><span className="h-px flex-1 bg-[#D9B972]/60" /><span className="font-display text-lg text-[#D9B972]">{verse.ref}</span><span className="h-px flex-1 bg-[#D9B972]/60" /></div>
          <Link to={verseLinkFromRef(verse.ref)} className="mt-6 inline-flex min-h-11 items-center gap-1 rounded-full border border-[#D9B972] px-6 font-body text-sm font-medium text-[#F0DFB0] hover:bg-[#D9B972]/15">{tx('Leer más', 'Read more')}<ChevronRight size={16} /></Link>
        </div>
      </article>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TILES.map(({ to, icon: Icon, es, en, img }) => { const [title, sub] = tx(es, en); return (
          <Link key={to} to={to} className="group relative min-h-[8.5rem] overflow-hidden rounded-2xl bg-[#1c1a18] p-4 shadow-soft transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none">
            <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1c1a18]/80 to-transparent" />
            <div className="relative flex h-full min-h-[6.5rem] flex-col justify-between">
              <div><p className="font-display text-xl text-[#FAF5EB]">{title}</p><p className="mt-0.5 font-body text-[13px] text-[#E8E0D0]">{sub}</p></div>
              <div className="flex items-end justify-between"><ChevronRight size={18} className="text-[#D9B972]" /><Icon size={34} strokeWidth={1.2} className="text-[#D9B972]/70" /></div>
            </div>
          </Link>
        ); })}
      </div>
    </section>
  );
}