import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Clock, Star, ChevronDown, User, Calendar, BookOpen, Headphones, ExternalLink } from "lucide-react";
import PodcastLinks from "../sermon/PodcastLinks";
import SermonPdfSummaryCard from "../sermon/SermonPdfSummaryCard";
import ContentActionBar from "../shared/ContentActionBar";
import SermonListenButton from "../audio/SermonListenButton";
import SermonFavoriteButton from "../sermon/SermonFavoriteButton";
import AwakenWatermark from '@/components/brand/AwakenWatermark';

const FALLBACK_THUMBNAILS = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=700&q=80",
  "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
  "https://images.unsplash.com/photo-1560439514-4e9645039924?w=700&q=80",
  "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=700&q=80",
  "https://images.unsplash.com/photo-1447023029613-de35ab17c54e?w=700&q=80",
];

function getThumb(s, idx) {
  return s.thumbnail || FALLBACK_THUMBNAILS[idx % FALLBACK_THUMBNAILS.length];
}

function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?#]+)/);
  return m ? m[1] : null;
}

export default function SermonExpandableCard({ s, idx, isAdmin, onUpdated, compact }) {
  const [expanded, setExpanded] = useState(false);
  const ytId = getYouTubeId(s.video_url);

  return (
    <div className="sermon-surface space-y-3">
      <div className="relative bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden hover:border-ndfm-gold/40 transition-[border-color] duration-300">
        <AwakenWatermark />
        {/* Collapsed header — always visible */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setExpanded(!expanded)}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setExpanded(!expanded); } }}
          className="w-full text-left cursor-pointer"
        >
          <div className="reading-photo-header relative h-[180px] overflow-hidden">
            <img
              src={getThumb(s, idx)}
              alt={s.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
              style={{ backgroundColor: "#171411" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            <div className="absolute top-2 right-2 z-10" onClick={e => e.stopPropagation()}>
              <SermonFavoriteButton sermonId={s.id} />
            </div>
            {s.featured && (
              <span className="absolute top-2 left-2 bg-ndfm-gold/90 text-ndfm-dark font-sans text-[8px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                <Star size={8} /> DESTACADO
              </span>
            )}
            {s.duration && (
              <span className="absolute bottom-2 right-2 bg-black/70 text-white/70 font-sans text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Clock size={8} />{s.duration}
              </span>
            )}
            {s.series && (
              <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-ndfm-gold font-sans text-[8px] font-bold px-2 py-0.5 rounded-full border border-ndfm-gold/20">
                {s.series}
              </span>
            )}
            {/* Expand indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
              <ChevronDown size={18} className={`text-white/50 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
            </div>
          </div>
          <div className="p-4 pb-3">
            <span className="block font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{s.series || s.category}</span>
            <h4 className="font-serif font-bold text-white text-[15px] leading-tight mb-1">{s.title}</h4>
            {!compact && <p className="font-sans text-ndfm-gold text-[11px] font-semibold mb-0.5">{s.speaker}</p>}
            <p className="font-sans text-white/30 text-[10px]">{s.date}</p>
          </div>
        </div>

        {/* Expanded content — inline */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-5 space-y-4">
                {/* Meta pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {s.speaker && (
                    <span className="flex items-center gap-1 font-sans text-[10px] text-ndfm-gold bg-ndfm-gold/10 border border-ndfm-gold/20 px-2.5 py-1 rounded-full">
                      <User size={10} /> {s.speaker}
                    </span>
                  )}
                  {s.date && (
                    <span className="flex items-center gap-1 font-sans text-[10px] text-white/50 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                      <Calendar size={10} /> {s.date}
                    </span>
                  )}
                  {s.category && (
                    <span className="flex items-center gap-1 font-sans text-[10px] text-white/50 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                      <BookOpen size={10} /> {s.category}
                    </span>
                  )}
                </div>

                {/* YouTube embed */}
                {ytId && (
                  <div className="rounded-xl overflow-hidden border border-white/10" style={{ paddingBottom: "56.25%", position: "relative" }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full"
                    />
                  </div>
                )}

                {/* Non-YouTube video link */}
                {s.video_url && !ytId && (
                  <a href={s.video_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3 hover:border-ndfm-gold/30 transition-colors group">
                    <div className="w-9 h-9 rounded-lg bg-ndfm-gold/15 flex items-center justify-center shrink-0">
                      <Play size={14} className="text-ndfm-gold ml-0.5" />
                    </div>
                    <span className="font-sans text-[12px] font-bold text-white group-hover:text-ndfm-gold transition-colors">Ver Video</span>
                    <ExternalLink size={12} className="text-white/20 ml-auto" />
                  </a>
                )}

                {/* Audio */}
                {s.audio_url && (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Headphones size={14} className="text-amber-400" />
                      <span className="font-sans text-[11px] font-bold text-white">Audio</span>
                    </div>
                    <audio controls className="w-full" preload="metadata" style={{ height: 36 }}>
                      <source src={s.audio_url} type="audio/mpeg" />
                    </audio>
                  </div>
                )}

                {/* Podcast links */}
                <PodcastLinks applePodcastUrl={s.apple_podcast_url} spotifyUrl={s.spotify_url} className="mt-1" />

                {/* AI Listen button */}
                {s.ai_summary && (
                  <SermonListenButton sermon={s} />
                )}

                {/* PDF link */}
                {s.pdf_url && (
                  <a href={s.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-amber-500/8 border border-amber-500/15 rounded-xl p-3 hover:bg-amber-500/12 transition-colors">
                    <BookOpen size={14} className="text-amber-400" />
                    <span className="font-sans text-[11px] font-bold text-amber-300">Descargar Bosquejo (PDF)</span>
                    <ExternalLink size={12} className="text-amber-400/40 ml-auto" />
                  </a>
                )}

                {/* Action bar */}
                <div className="pt-2 border-t border-white/5">
                  <ContentActionBar
                    title={s.title}
                    shareUrl={`${window.location.origin}/sermon?id=${s.id}`}
                    textContent={`${s.title} — ${s.speaker}`}
                    pdfUrl={s.pdf_url}
                    emailSubject={`NDFM Sermón — ${s.title}`}
                    compact
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Summary card — always below, expands independently */}
      <SermonPdfSummaryCard sermon={s} isAdmin={isAdmin} onUpdated={onUpdated} />
    </div>
  );
}