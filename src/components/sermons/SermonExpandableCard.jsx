import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Clock, Star, ChevronRight, User, Calendar, BookOpen, Headphones, ExternalLink } from "lucide-react";
import PodcastLinks from "../sermon/PodcastLinks";
import SermonPdfSummaryCard from "../sermon/SermonPdfSummaryCard";
import ContentActionBar from "../shared/ContentActionBar";
import SermonListenButton from "../audio/SermonListenButton";
import SermonFavoriteButton from "../sermon/SermonFavoriteButton";

const FALLBACK_THUMBNAILS = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=500&q=70",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=500&q=70",
  "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=500&q=70",
  "https://images.unsplash.com/photo-1560439514-4e9645039924?w=500&q=70",
  "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=500&q=70",
  "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=500&q=70",
];

const getThumb = (s, idx) => s.thumbnail || FALLBACK_THUMBNAILS[idx % FALLBACK_THUMBNAILS.length];

function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?#]+)/);
  return m ? m[1] : null;
}

const pill = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D9B972]/40 px-2.5 py-0.5 font-body text-[11px] text-calm-muted";

/** Compact Veritas-style message row: black-and-white thumbnail, title, speaker; expands to video, audio and tools. */
export default function SermonExpandableCard({ s, idx, isAdmin, onUpdated, compact }) {
  const [expanded, setExpanded] = useState(false);
  const ytId = getYouTubeId(s.video_url);
  const toggle = () => setExpanded(v => !v);

  return (
    <div className="space-y-2">
      <div className={`gold-glow overflow-hidden rounded-2xl border bg-calm-paper ${expanded ? "border-[#D9B972]/60" : "border-calm-line"}`}>
        <div role="button" tabIndex={0} aria-expanded={expanded} onClick={toggle}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
          className="flex w-full cursor-pointer items-center gap-3 p-3 text-left">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
            <img src={getThumb(s, idx)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover [filter:grayscale(1)_contrast(1.1)_brightness(0.8)]" />
            <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#D9B972] text-[#1c1a18] shadow-lg"><Play size={14} className="ml-0.5" fill="currentColor" /></span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate font-body text-[10px] font-semibold uppercase tracking-widest text-[#D9B972]">
              {s.featured && <Star size={10} />}{s.ai_summary?.trim() && <BookOpen size={10} />}{s.series || s.category}{s.duration ? ` · ${s.duration}` : ""}
            </p>
            <h4 className="mt-0.5 font-display text-lg font-medium normal-case leading-tight tracking-normal text-calm-ink line-clamp-2">{s.title}</h4>
            <p className="mt-0.5 truncate font-body text-xs text-calm-muted">{!compact && s.speaker}{!compact && s.speaker && s.date ? " · " : ""}{s.date}</p>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-1" onClick={e => e.stopPropagation()}>
            <SermonFavoriteButton sermonId={s.id} />
            <ChevronRight size={18} onClick={toggle} className={`text-[#D9B972] transition-transform duration-300 ${expanded ? "rotate-90" : ""}`} />
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
              <div className="space-y-4 px-4 pb-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {s.speaker && <span className={pill}><User size={12} style={{ color: '#D9B972' }} />{s.speaker}</span>}
                  {s.date && <span className={pill}><Calendar size={12} style={{ color: '#D9B972' }} />{s.date}</span>}
                  {s.category && <span className={pill}><BookOpen size={12} style={{ color: '#D9B972' }} />{s.category}</span>}
                  {s.duration && <span className={pill}><Clock size={12} style={{ color: '#D9B972' }} />{s.duration}</span>}
                </div>
                {ytId && (
                  <div className="relative overflow-hidden rounded-xl border border-calm-line" style={{ paddingBottom: "56.25%" }}>
                    <iframe title={s.title} src={`https://www.youtube.com/embed/${ytId}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
                  </div>
                )}
                {s.video_url && !ytId && (
                  <a href={s.video_url} target="_blank" rel="noopener noreferrer" className="group flex min-h-12 items-center gap-3 rounded-xl border border-calm-line bg-calm-sand p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9B972] text-[#1c1a18]"><Play size={14} className="ml-0.5" /></span>
                    <span className="font-body text-sm font-semibold text-calm-ink">Ver video</span>
                    <ExternalLink size={14} className="ml-auto text-calm-muted" />
                  </a>
                )}
                {s.audio_url && (
                  <div className="rounded-xl border border-calm-line bg-calm-sand p-3">
                    <p className="mb-2 flex items-center gap-2 font-body text-sm font-semibold text-calm-ink"><Headphones size={15} style={{ color: '#D9B972' }} />Audio</p>
                    <audio controls className="w-full" preload="metadata" style={{ height: 36 }}><source src={s.audio_url} type="audio/mpeg" /></audio>
                  </div>
                )}
                <PodcastLinks applePodcastUrl={s.apple_podcast_url} spotifyUrl={s.spotify_url} className="mt-1" />
                {s.ai_summary && <SermonListenButton sermon={s} />}
                <SermonPdfSummaryCard sermon={s} isAdmin={isAdmin} onUpdated={onUpdated} />
                <div className="border-t border-calm-line pt-3">
                  <ContentActionBar title={s.title} shareUrl={`${window.location.origin}/sermon?id=${s.id}`} textContent={`${s.title} — ${s.speaker}`} sermon={s} emailSubject={`NDFM Sermón — ${s.title}`} compact />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}