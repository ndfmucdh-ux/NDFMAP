import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';
import { FOR_YOU_META } from '@/lib/forYouMeta';
import { photoUrl } from '@/components/foryou/forYouUtils';

const TILES = [
  ['men', 'Hombres', 'Men'], ['women', 'Mujeres', 'Women'], ['youth', 'Jóvenes', 'Youth'],
  ['kids', 'Niños', 'Kids'], ['marriage', 'Matrimonio', 'Marriage'], ['newBeliever', 'Nuevo creyente', 'New believer'],
];

const BOOKS = [['Juan', 'John', 43], ['Salmos', 'Psalms', 19], ['Proverbios', 'Proverbs', 20], ['Romanos', 'Romans', 45], ['Génesis', 'Genesis', 1], ['Mateo', 'Matthew', 40], ['Isaías', 'Isaiah', 23]];

function Heading({ children }) {
  return <h3 className="mb-3 font-display text-2xl text-calm-ink">{children}</h3>;
}

/** Audience tiles (each opens its study themes) and "Start reading" book chips. */
export default function HomeForYouSection() {
  const tx = useTx();
  return (
    <section className="mx-auto max-w-4xl px-5 pb-8 lg:px-10">
      <Heading>{tx('Para ti', 'For you')}</Heading>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TILES.map(([key, es, en]) => {
          const meta = FOR_YOU_META[key];
          const Icon = meta.icon;
          return (
            <Link key={key} to={`/para-ti/${key}`} className="group relative flex h-28 items-end overflow-hidden rounded-2xl bg-[#2C2926] p-3 shadow-soft">
              <img src={photoUrl(meta.photo)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" style={{ filter: 'grayscale(1)' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
              <Icon className="absolute right-3 top-3 h-6 w-6 text-[#d9b77e]" strokeWidth={1.4} />
              <span className="relative font-cinzel text-sm font-semibold text-[#FAF5EB]">{tx(es, en)}</span>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 flex items-center justify-between">
        <Heading>{tx('Empieza a leer', 'Start reading')}</Heading>
        <Link to="/biblia" className="mb-3 font-body text-sm font-medium text-calm-accent">{tx('Todos los libros', 'All books')}</Link>
      </div>
      <div className="calm-chip-strip">
        {BOOKS.map(([es, en, id]) => (
          <Link key={id} to={`/biblia?book=${id}&chapter=1`} className="card-soft inline-flex min-h-12 items-center px-5 font-cinzel text-sm text-calm-ink">{tx(es, en)}</Link>
        ))}
      </div>
    </section>
  );
}