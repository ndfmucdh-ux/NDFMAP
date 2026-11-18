import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Clock, Star, ChevronDown, User, Calendar, BookOpen, Headphones, ExternalLink } from "lucide-react";
import PodcastLinks from "../sermon/PodcastLinks";
import SermonPdfSummaryCard from "../sermon/SermonPdfSummaryCard";
import ContentActionBar from "../shared/ContentActionBar";
import SermonListenButton from "../audio/SermonListenButton";
import SermonFavoriteButton from "../sermon/SermonFavoriteButton";

const FALLBACK_THUMBNAILS = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=700&q=80",
  "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
  "https://images.unsplash.com/photo-1560439514-4e9645039924?w=700&q=80",
  "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=700&q=80",
  "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=700&q=80",
];

const getThumb = (s, idx) => s.thumbnail || FALLBACK_THUMBNAILS[idx % FALLBACK_THUMBNAILS.length];

function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?#]+)/);
  return m ? m[1] : null;
}

const pill = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-calm-line bg-calm-sand px-3 py-1 font-body text-[12px] text-calm-muted";

/** Message card: photo with play button, serif title, expands to video, audio and tools. */
export default function SermonExpandableCard({ s, idx, isAdmin, onUpdated, compact }) {
  const [expanded, setExpanded] = useState(false);
  const ytId = getYouTubeId(s.video_url);
  const toggle = () => setExpanded(v => !v);

  return (
    <div className="space-y-3">
      <div className="card-soft overflow-hidden">
        <div role="button" tabIndex={0} aria-expanded={expanded} onClick={toggle}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
          className="w-full cursor-pointer text-left">
          <div className="relative aspect-[16/10] overflow-hidden">
            <img src={getThumb(s, idx)} alt={s.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-calm-accent text-white shadow-lg"><Play size={22} className="ml-0.5" fill="currentColor" /></span>
            <div className="absolute right-3 top-3 z-10" onClick={e => e.stopPropagation()}><SermonFavoriteButton sermonId={s.id} /></div>
            {s.featured && <span className={`${pill} absolute left-3 top-3 !bg-calm-paper text-calm-ink`}><Star size={12} className="text-calm-accent" />Destacado</span>}
            {s.duration && <span className={`${pill} absolute bottom-3 right-3 !bg-calm-paper text-calm-ink`}><Clock size={12} />{s.duration}</span>}
          </div>
          <div className="flex items-start gap-3 p-5">
            <div className="min-w-0 flex-1">
              <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-accent">{s.series || s.category}</p>
              <h4 className="mt-1 font-display text-2xl leading-tight text-calm-ink">{s.title}</h4>
              {!compact && s.speaker && <p className="mt-2 font-body text-sm text-calm-ink">{s.speaker}</p>}
              {s.date && <p className="mt-0.5 flex items-center gap-1.5 font-body text-[13px] text-calm-muted"><Calendar size={13} />{s.date}</p>}
            </div>
            <ChevronDown size={20} className={`mt-1 shrink-0 text-calm-muted transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
              <div className="space-y-4 px-5 pb-5">
                <div className="flex flex-wrap items-center gap-2">
                  {s.speaker && <span className={pill}><User size={12} />{s.speaker}</span>}
                  {s.date && <span className={pill}><Calendar size={12} />{s.date}</span>}
                  {s.category && <span className={pill}><BookOpen size={12} />{s.category}</span>}
                </div>
                {ytId && (
                  <div className="relative overflow-hidden rounded-xl border border-calm-line" style={{ paddingBottom: "56.25%" }}>
                    <iframe title={s.title} src={`https://www.youtube.com/embed/${ytId}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full" />
                  </div>
                )}
                {s.video_url && !ytId && (
                  <a href={s.video_url} target="_blank" rel="noopener noreferrer" className="group flex min-h-12 items-center gap-3 rounded-xl border border-calm-line bg-calm-sand p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-calm-sage text-calm-paper"><Play size={14} className="ml-0.5" /></span>
                    <span className="font-body text-sm font-semibold text-calm-ink">Ver video</span>
                    <ExternalLink size={14} className="ml-auto text-calm-muted" />
                  </a>
                )}
                {s.audio_url && (
                  <div className="rounded-xl border border-calm-line bg-calm-sand p-3">
                    <p className="mb-2 flex items-center gap-2 font-body text-sm font-semibold text-calm-ink"><Headphones size={15} className="text-calm-sage" />Audio</p>
                    <audio controls className="w-full" preload="metadata" style={{ height: 36 }}><source src={s.audio_url} type="audio/mpeg" /></audio>
                  </div>
                )}
                <PodcastLinks applePodcastUrl={s.apple_podcast_url} spotifyUrl={s.spotify_url} className="mt-1" />
                {s.ai_summary && <SermonListenButton sermon={s} />}
                <div className="border-t border-calm-line pt-3">
                  <ContentActionBar title={s.title} shareUrl={`${window.location.origin}/sermon?id=${s.id}`} textContent={`${s.title} — ${s.speaker}`} sermon={s} emailSubject={`NDFM Sermón — ${s.title}`} compact />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <SermonPdfSummaryCard sermon={s} isAdmin={isAdmin} onUpdated={onUpdated} />
    </div>
  );
}