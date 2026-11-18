import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { calmCard } from '@/components/conectar/connectStyles';

/** Notes written on verses inside the Bible reader, shown alongside personal notes. */
export default function BibleNotesList({ user, search }) {
  const { data = [], isPending } = useQuery({
    queryKey: ['bible-notes', user.email],
    queryFn: () => base44.entities.NotaBiblica.filter({ user_email: user.email }, '-created_date', 100),
  });
  const term = search.trim().toLowerCase();
  const items = term ? data.filter(n => `${n.text} ${n.verse}`.toLowerCase().includes(term)) : data;
  if (isPending) return <p role="status" className="text-sm text-calm-muted">Cargando notas de la Biblia…</p>;
  if (!items.length) return <p className="text-sm text-calm-muted">Las notas que escribas sobre un versículo en la Biblia aparecerán aquí.</p>;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(n => (
        <Link key={n.id} to={`/biblia?book=${n.book_id}&chapter=${n.chapter}${parseInt(n.verse) ? `&verse=${parseInt(n.verse)}` : ''}`} className={`${calmCard} block p-5 hover:border-calm-sage`}>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-calm-sage"><BookOpen size={12} />{n.verse || `Capítulo ${n.chapter}`}</p>
          <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-calm-ink">{n.text}</p>
        </Link>
      ))}
    </div>
  );
}