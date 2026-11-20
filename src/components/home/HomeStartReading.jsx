import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';
import { photoUrl } from '@/components/foryou/forYouUtils';
import HomeSectionHeader from './HomeSectionHeader';
import { CARD, PHOTO, SHADE } from './veritasCard';

const BOOKS = [['Juan', 'John', 43, 'mountains'], ['Salmos', 'Psalms', 19, 'waterfall'], ['Proverbios', 'Proverbs', 20, 'wheat'], ['Romanos', 'Romans', 45, 'chapel']];

/** Four small book cards with photo backgrounds; "More" opens the full book list. */
export default function HomeStartReading() {
  const tx = useTx();
  return (
    <section className="mx-auto max-w-4xl px-5 pb-6 lg:px-10">
      <HomeSectionHeader label={tx('Empieza a leer', 'Start reading')} linkTo="/biblia" linkLabel={tx('Más', 'More')} />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {BOOKS.map(([es, en, id, photo]) => (
          <Link key={id} to={`/biblia?book=${id}&chapter=1`} className={`${CARD} flex h-16 items-center px-4`}>
            <img src={photoUrl(photo)} alt="" loading="lazy" className={PHOTO} />
            <div className={SHADE} />
            <span className="relative font-display text-lg text-[#FAF5EB]">{tx(es, en)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}