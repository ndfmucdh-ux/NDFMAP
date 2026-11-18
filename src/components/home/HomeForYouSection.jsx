import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';

const AUDIENCES = [
  { es: 'Hombres', en: 'Men', to: '/comunidad', img: 'photo-1464822759023-fed622ff2c3b' },
  { es: 'Mujeres', en: 'Women', to: '/comunidad', img: 'photo-1490750967868-88df5691cc3c' },
  { es: 'Jóvenes', en: 'Youth', to: '/comunidad', img: 'photo-1470252649378-9c29740c9fa8' },
  { es: 'Niños', en: 'Kids', to: '/superkids', img: 'photo-1419242902214-272b3f66ee7a' },
  { es: 'Matrimonios', en: 'Marriage', to: '/matrimonios', img: 'photo-1516912481808-3406841bd33c' },
  { es: 'Nuevo creyente', en: 'New believer', to: '/nuevos-creyentes', img: 'photo-1448375240586-882707db888b' },
];

const BOOKS = [['Juan', 'John', 43], ['Salmos', 'Psalms', 19], ['Proverbios', 'Proverbs', 20], ['Romanos', 'Romans', 45], ['Génesis', 'Genesis', 1], ['Mateo', 'Matthew', 40], ['Isaías', 'Isaiah', 23]];

function Heading({ children }) {
  return <h3 className="mb-3 font-display text-2xl text-calm-ink">{children}</h3>;
}

/** Veritas "For you" photo tiles and "Start reading" book chips. */
export default function HomeForYouSection() {
  const tx = useTx();
  return (
    <section className="mx-auto max-w-4xl px-5 pb-8 lg:px-10">
      <Heading>{tx('Para ti', 'For you')}</Heading>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {AUDIENCES.map(({ es, en, to, img }) => (
          <Link key={es} to={to} className="group relative flex h-24 items-end overflow-hidden rounded-2xl bg-[#1c1a18] p-3 shadow-soft">
            <img src={`https://images.unsplash.com/${img}?w=500&q=60`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1c1a18]/80 to-transparent" />
            <span className="relative font-cinzel text-sm font-semibold text-[#FAF5EB]">{tx(es, en)}</span>
          </Link>
        ))}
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