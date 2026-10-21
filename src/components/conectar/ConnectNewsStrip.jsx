import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import NewsCard from './NewsCard';
import NewsReader from './NewsReader';
import { calmEyebrow } from './connectStyles';
import useTx from './useTx';

/** Latest three announcements on the Conectar hub. */
export default function ConnectNewsStrip() {
  const tx = useTx();
  const [reading, setReading] = useState(null);
  const { data: news = [], isLoading } = useQuery({
    queryKey: ['connect-news'],
    queryFn: () => base44.entities.Noticia.list('-created_date', 3),
    staleTime: 2 * 60 * 1000,
  });
  if (!isLoading && !news.length) return null;

  return (
    <section aria-labelledby="connect-news">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className={calmEyebrow}>{tx('Actualidad', 'Latest')}</p>
          <h2 id="connect-news" className="mt-2 font-display text-4xl text-calm-ink">{tx('Noticias de la casa', 'House news')}</h2>
        </div>
        <Link to="/noticias" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 font-body text-sm font-semibold text-calm-sage">
          {tx('Ver todas', 'See all')} <ArrowRight size={15} />
        </Link>
      </div>
      {isLoading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map(i => <div key={i} className="h-72 animate-pulse rounded-2xl bg-calm-sand" />)}
        </div>
      ) : (
        <div className="calm-chip-strip mt-6 lg:!mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:!px-0 lg:[mask-image:none]">
          {news.map(n => (
            <div key={n.id} className="w-[78vw] max-w-sm whitespace-normal lg:w-auto lg:max-w-none">
              <NewsCard item={n} onRead={() => setReading(n)} />
            </div>
          ))}
        </div>
      )}
      {reading && <NewsReader article={reading} onClose={() => setReading(null)} />}
    </section>
  );
}