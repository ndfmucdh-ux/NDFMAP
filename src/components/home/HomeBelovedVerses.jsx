import { useState } from 'react';
import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';
import HomeSectionHeader from '@/components/home/HomeSectionHeader';
import { BELOVED_THEMES } from '@/components/home/belovedThemes';

/** Favourite verses by theme: tap a theme to open a card with suggested verses inline. */
export default function HomeBelovedVerses() {
  const tx = useTx();
  const [open, setOpen] = useState(null);
  const theme = BELOVED_THEMES.find((x) => x.id === open);
  return (
    <section className="mx-auto max-w-3xl px-4 pt-5 lg:px-8">
      <HomeSectionHeader label={tx('Versículos amados', 'Beloved verses')} linkTo="/crecer?area=descubrir" linkLabel={tx('Descubrir', 'Discover')} />
      <div className="calm-chip-strip">
        {BELOVED_THEMES.map((x) => (
          <button key={x.id} type="button" onClick={() => setOpen(open === x.id ? null : x.id)} aria-pressed={open === x.id}
            className={`min-h-10 rounded-full border px-4 font-cinzel text-sm ${open === x.id ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink'}`}>
            {tx(x.es, x.en)}
          </button>
        ))}
      </div>
      {theme && (
        <div className="card-soft mt-2 divide-y divide-calm-line">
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