import { Play, Heart, MessageCircle, CheckCircle, Trash2 } from 'lucide-react';
import useTx from './useTx';
import PrivateImage from '@/components/shared/PrivateImage';

const FALLBACK = 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=70';

export default function VideoTestimonyCard({ video, commentCount, isAdmin, userEmail, onOpen, onLike, onApprove, onDelete }) {
  const tx = useTx();
  const liked = !!userEmail && (video.liked_by || []).includes(userEmail);
  return (
    <article className={`group flex flex-col overflow-hidden rounded-2xl border bg-calm-paper ${video.aprobado ? 'border-calm-line hover:border-calm-sage' : 'border-dashed border-calm-accent'}`}>
      <button type="button" onClick={onOpen} aria-label={`${tx('Ver', 'Watch')} ${video.title}`} className="relative block aspect-video overflow-hidden bg-calm-slate">
        <PrivateImage src={video.thumbnail} fallback={FALLBACK} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-calm-paper text-calm-sage shadow-lg"><Play size={20} className="ml-1" /></span>
        {!video.aprobado && <span className="absolute right-3 top-3 rounded-full bg-calm-paper px-3 py-1 font-body text-xs font-semibold text-calm-accent">{tx('Pendiente', 'Pending')}</span>}
      </button>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-body text-xs font-semibold uppercase tracking-widest text-calm-sage">{video.category || 'General'}</p>
        <h3 className="mt-2 line-clamp-2 font-display text-2xl leading-tight text-calm-ink">{video.title}</h3>
        <p className="mt-1 font-body text-sm text-calm-muted">{video.persona}</p>
        <div className="mt-auto flex items-center gap-4 border-t border-calm-line pt-3">
          <button type="button" onClick={onLike} disabled={video._optimistic} aria-busy={!!video._optimistic} aria-pressed={liked} className={`flex min-h-11 items-center gap-1.5 font-body text-sm font-semibold ${liked ? 'text-calm-accent' : 'text-calm-muted hover:text-calm-accent'}`}><Heart size={16} className={liked ? 'fill-current' : ''} /> {video.likes || 0}</button>
          <button type="button" onClick={onOpen} className="flex min-h-11 items-center gap-1.5 font-body text-sm font-semibold text-calm-muted hover:text-calm-sage"><MessageCircle size={16} /> {commentCount}</button>
          {isAdmin && (
            <div className="ml-auto flex gap-1">
              {!video.aprobado && <button type="button" onClick={onApprove} aria-label={tx('Aprobar', 'Approve')} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-sage hover:bg-calm-sand"><CheckCircle size={16} /></button>}
              <button type="button" onClick={onDelete} aria-label={tx('Eliminar', 'Delete')} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand hover:text-calm-accent"><Trash2 size={16} /></button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}