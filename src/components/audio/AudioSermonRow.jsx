import { Play, Pause, Clock, Video } from "lucide-react";
import PodcastLinks from "@/components/sermon/PodcastLinks";

const FALLBACK = "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=200&q=60";

export default function AudioSermonRow({ sermon, active, paused, onPlay }) {
  const hasAudio = !!sermon.audio_url;
  const Icon = !hasAudio ? Video : active && !paused ? Pause : Play;
  const action = hasAudio
    ? { as: "button", props: { type: "button", onClick: onPlay } }
    : { as: "a", props: { href: sermon.video_url, target: "_blank", rel: "noopener noreferrer" } };
  const Tag = action.as;
  return (
    <article className={`flex items-center gap-4 rounded-2xl border p-3 transition-colors sm:p-4 ${active ? "border-calm-sage bg-calm-sand" : "border-calm-line bg-calm-paper hover:border-calm-sage"}`}>
      <Tag {...action.props} aria-label={`${hasAudio ? "Escuchar" : "Ver"} ${sermon.title}`} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
        <img src={sermon.thumbnail || FALLBACK} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center bg-black/30">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-calm-paper text-calm-sage"><Icon size={15} className={Icon === Play ? "ml-0.5" : ""} /></span>
        </span>
      </Tag>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-heading text-base font-bold text-calm-ink">{sermon.title}</h3>
        <p className="font-body text-sm font-semibold text-calm-sage">{sermon.speaker}</p>
        <div className="mt-1 flex flex-wrap items-center gap-3 font-body text-xs text-calm-muted">
          {sermon.series && <span>{sermon.series}</span>}
          {sermon.duration && <span className="flex items-center gap-1"><Clock size={11} /> {sermon.duration}</span>}
        </div>
      </div>
      <PodcastLinks applePodcastUrl={sermon.apple_podcast_url} spotifyUrl={sermon.spotify_url} className="hidden md:flex" />
    </article>
  );
}