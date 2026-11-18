import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';
import { MINISTRY_CATALOG } from '@/components/ministry/ministryCatalog';
import { useLanguage } from '@/context/LanguageContext';

const byId = (id) => MINISTRY_CATALOG.find((m) => m.id === id);

const EXTRA = {
  marriage: { es: 'Matrimonios', en: 'Marriage', to: '/matrimonios', img: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=700&q=70' },
  believer: { es: 'Nuevo creyente', en: 'New believer', to: '/nuevos-creyentes', img: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=700&q=70' },
};

function fromMinistry(id, es, en) {
  const m = byId(id);
  return { es, en, to: m?.href || '/ministerios-hub', img: m?.heroImage };
}

const BOOKS = [['Juan', 'John', 43], ['Salmos', 'Psalms', 19], ['Proverbios', 'Proverbs', 20], ['Romanos', 'Romans', 45], ['Génesis', 'Genesis', 1], ['Mateo', 'Matthew', 40], ['Isaías', 'Isaiah', 23]];

function Heading({ children }) {
  return <h3 className="mb-3 font-display text-2xl text-calm-ink">{children}</h3>;
}

/** Ministry photo tiles (each opens its own ministry page) and "Start reading" book chips. */
export default function HomeForYouSection() {
  const tx = useTx();
  const { lang } = useLanguage();
  const tiles = [
    fromMinistry('hijos-del-rey', 'Hombres', 'Men'),
    fromMinistry('hijas-del-rey', 'Mujeres', 'Women'),
    fromMinistry('youthverse', 'Jóvenes', 'Youth'),
    fromMinistry('superkids', 'Niños', 'Kids'),
    EXTRA.marriage,
    EXTRA.believer,
  ];
  return (
    <section className="mx-auto max-w-4xl px-5 pb-8 lg:px-10">
      <Heading>{tx('Para ti', 'For you')}</Heading>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map(({ es, en, to, img }) => (
          <Link key={es} to={to} className="group relative flex h-28 items-end overflow-hidden rounded-2xl bg-[#2C2926] p-3 shadow-soft">
            {img && <img src={img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <span className="relative font-cinzel text-sm font-semibold text-[#FAF5EB]" lang={lang}>{tx(es, en)}</span>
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