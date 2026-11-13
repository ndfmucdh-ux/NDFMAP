import { Play, Eye, Heart } from 'lucide-react';
import { formatDuration, formatCount } from './channelFormat';

export default function ChannelVideoCard({ video, onOpen }) {
  const date = video.published_at ? new Date(video.published_at).toLocaleDateString('es-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  return (
    <button type="button" onClick={() => onOpen(video)} className="group flex flex-col overflow-hidden rounded-2xl border border-calm-line bg-calm-paper text-left transition-colors hover:border-calm-sage">
      <div className="relative aspect-video w-full overflow-hidden bg-calm-slate">
        {video.thumbnail_url && <img src={video.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" style={{ objectPosition: 'center' }} />}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur"><Play size={20} className="ml-0.5 fill-current" /></span>
        </span>
        {video.duration && <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">{formatDuration(video.duration)}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-heading text-base font-bold leading-snug text-calm-ink">{video.title}</h3>
        <div className="mt-auto flex items-center gap-3 font-body text-xs text-calm-muted">
          <span>{date}</span>
          <span className="flex items-center gap-1"><Eye size={13} />{formatCount(video.views)}</span>
          <span className="flex items-center gap-1"><Heart size={13} />{formatCount(video.likes)}</span>
        </div>
      </div>
    </button>
  );
}