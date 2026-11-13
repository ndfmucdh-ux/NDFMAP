import { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import ModalPortal from '@/components/shared/ModalPortal';
import { watchUrl } from './channelFormat';

export default function ChannelVideoPlayer({ video, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <ModalPortal>
      <div role="dialog" aria-modal="true" aria-label={video.title} onClick={onClose} className="fixed inset-0 z-[130] flex items-center justify-center bg-black/90 p-4 font-body text-white"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1rem)', paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)' }}>
        <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
          <div className="mb-3 flex justify-end">
            <button type="button" onClick={onClose} aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 hover:bg-white/20"><X size={20} /></button>
          </div>
          <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
            <iframe title={video.title} src={`https://www.youtube-nocookie.com/embed/${video.video_id}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full border-0" />
          </div>
          <h2 className="mt-4 font-heading text-xl font-bold leading-snug sm:text-2xl">{video.title}</h2>
          {video.description && <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-white/70">{video.description}</p>}
          <a href={watchUrl(video.video_id)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-white/80 underline underline-offset-4 hover:text-white">
            Ver en YouTube <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </ModalPortal>
  );
}