import { Link } from 'react-router-dom';
import useTx from '@/components/conectar/useTx';
import HomeSectionHeader from '@/components/home/HomeSectionHeader';

const VERSES = [
  { id: 43, ch: 3, v: 16, ref: 'Juan 3:16', refEn: 'John 3:16', es: 'Porque de tal manera amó Dios al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.', en: 'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.' },
  { id: 19, ch: 23, v: 1, ref: 'Salmos 23:1', refEn: 'Psalm 23:1', es: 'Jehová es mi pastor; nada me faltará.', en: 'The Lord is my shepherd; I shall not want.' },
  { id: 50, ch: 4, v: 13, ref: 'Filipenses 4:13', refEn: 'Philippians 4:13', es: 'Todo lo puedo en Cristo que me fortalece.', en: 'I can do all things through Christ who strengthens me.' },
  { id: 20, ch: 3, v: 5, ref: 'Proverbios 3:5', refEn: 'Proverbs 3:5', es: 'Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia.', en: 'Trust in the Lord with all your heart and lean not on your own understanding.' },
  { id: 23, ch: 41, v: 10, ref: 'Isaías 41:10', refEn: 'Isaiah 41:10', es: 'No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios que te esfuerzo.', en: 'Do not fear, for I am with you; do not be dismayed, for I am your God.' },
];

/** Favourite verses, each opening the reader at that verse. */
export default function HomeBelovedVerses() {
  const tx = useTx();
  return (
    <section className="mx-auto max-w-3xl px-4 pt-6 lg:px-8">
      <HomeSectionHeader label={tx('Versículos amados', 'Beloved verses')} linkTo="/crecer?area=descubrir" linkLabel={tx('Descubrir', 'Discover')} />
      <div className="space-y-2">
        {VERSES.map((x) => (
          <Link key={x.ref} to={`/biblia?book=${x.id}&chapter=${x.ch}&verse=${x.v}`} className="card-soft block px-4 py-3">
            <p className="font-display text-[16px] italic leading-snug text-calm-ink">“{tx(x.es, x.en)}”</p>
            <p className="mt-1.5 font-cinzel text-xs text-calm-accent">{tx(x.ref, x.refEn)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}