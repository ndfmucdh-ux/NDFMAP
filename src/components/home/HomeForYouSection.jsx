import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';
import { FOR_YOU_META } from '@/lib/forYouMeta';
import { photoUrl } from '@/components/foryou/forYouUtils';
import { CARD, PHOTO, SHADE } from './veritasCard';

const TILES = [
  ['men', 'Hombres', 'Men'], ['women', 'Mujeres', 'Women'], ['youth', 'Jóvenes', 'Youth'],
  ['kids', 'Niños', 'Kids'], ['marriage', 'Matrimonio', 'Marriage'], ['newBeliever', 'Nuevo creyente', 'New believer'],
];

const BOOKS = [['Juan', 'John', 43], ['Salmos', 'Psalms', 19], ['Proverbios', 'Proverbs', 20], ['Romanos', 'Romans', 45], ['Génesis', 'Genesis', 1], ['Mateo', 'Matthew', 40], ['Isaías', 'Isaiah', 23]];

function Label({ children }) {
  return <h3 className="mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.25em] text-calm-muted">{children}</h3>;
}

/** Audience tiles (black-and-white photo, centered gold icon) and "Start reading" book chips. */
export default function HomeForYouSection() {
  const tx = useTx();
  return (
    <section className="mx-auto max-w-4xl px-5 pb-8 lg:px-10">
      <Label>{tx('Para ti', 'For you')}</Label>
      <div className="grid grid-cols-3 gap-3">
        {TILES.map(([key, es, en]) => {
          const meta = FOR_YOU_META[key];
          const Icon = meta.icon;
          return (
            <Link key={key} to={`/para-ti/${key}`} className={`${CARD} flex h-24 flex-col items-center justify-center gap-2 p-2`}>
              <img src={photoUrl(meta.photo)} alt="" loading="lazy" className={PHOTO} />
              <div className={SHADE} />
              <Icon className="relative h-6 w-6 text-[#D9B972]" strokeWidth={1.3} />
              <span className="relative text-center font-display text-sm text-[#FAF5EB]">{tx(es, en)}</span>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 flex items-center justify-between">
        <Label>{tx('Empieza a leer', 'Start reading')}</Label>
        <Link to="/biblia" className="mb-3 font-body text-sm font-medium text-calm-gold">{tx('Todos los libros', 'All books')}</Link>
      </div>
      <div className="calm-chip-strip">
        {BOOKS.map(([es, en, id]) => (
          <Link key={id} to={`/biblia?book=${id}&chapter=1`} className="card-soft inline-flex min-h-12 items-center px-5 font-display text-base text-calm-ink">{tx(es, en)}</Link>
        ))}
      </div>
    </section>
  );
}