import { useState } from 'react';
import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';
import { photoUrl } from '@/components/foryou/forYouUtils';
import HomeSectionHeader from '@/components/home/HomeSectionHeader';
import { BELOVED_THEMES } from '@/components/home/belovedThemes';
import { CARD, PHOTO, SHADE } from './veritasCard';

const PHOTOS = { love: 'candle', peace: 'dove', strength: 'mountains', trust: 'sunrise' };

/** Four small themed cards with photo backgrounds; tap one to read its verses inline. "More" opens Discover. */
export default function HomeBelovedVerses() {
  const tx = useTx();
  const [open, setOpen] = useState(null);
  const themes = BELOVED_THEMES.slice(0, 4);
  const theme = themes.find((x) => x.id === open);
  return (
    <section className="mx-auto max-w-4xl px-5 pb-8 lg:px-10">
      <HomeSectionHeader label={tx('Versículos amados', 'Beloved verses')} linkTo="/crecer?area=descubrir" linkLabel={tx('Más', 'More')} />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {themes.map((x) => (
          <button key={x.id} type="button" onClick={() => setOpen(open === x.id ? null : x.id)} aria-pressed={open === x.id}
            className={`${CARD} flex h-16 items-center px-4 text-left ${open === x.id ? '!border-[#D9B972]' : ''}`}>
            <img src={photoUrl(PHOTOS[x.id])} alt="" loading="lazy" className={PHOTO} />
            <div className={SHADE} />
            <span className="relative font-display text-lg text-[#FAF5EB]">{tx(x.es, x.en)}</span>
          </button>
        ))}
      </div>
      {theme && (
        <div className="card-soft mt-3 divide-y divide-calm-line">
          {theme.verses.map((x) => (
            <Link key={x.ref} to={`/biblia?book=${x.b}&chapter=${x.c}&verse=${x.v}`} className="block px-4 py-3">
              <p className="font-display text-[15px] italic leading-snug text-calm-ink">“{tx(x.es, x.en)}”</p>
              <p className="mt-1 font-cinzel text-xs text-calm-accent">{tx(x.ref, x.refEn)}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}