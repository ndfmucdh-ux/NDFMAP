import { Video } from 'lucide-react';

/** Plays YouTube, Vimeo or direct video files inside the app. */
function embedUrl(url = '') {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`;
  return null;
}

export default function VideoEmbed({ media }) {
  const src = embedUrl(media.video_url);
  return (
    <div onClick={e => e.stopPropagation()} className="flex min-h-[35vh] flex-1 items-center justify-center p-4">
      <div className="aspect-video w-full max-w-4xl overflow-hidden rounded-2xl bg-black">
        {src ? (
          <iframe src={src} title={media.title} className="h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        ) : media.video_url ? (
          <video src={media.video_url} poster={media.thumbnail} controls autoPlay playsInline className="h-full w-full" />
        ) : (
          <div className="flex h-full items-center justify-center"><Video size={64} className="text-white/30" /></div>
        )}
      </div>
    </div>
  );
}