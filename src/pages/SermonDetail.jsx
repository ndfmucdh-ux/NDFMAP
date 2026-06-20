import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Play, Headphones, Calendar, Clock, BookOpen, User, Share2, ExternalLink, Flame } from "lucide-react";
import { motion } from "framer-motion";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import PodcastLinks from "../components/sermon/PodcastLinks";
import ContentActionBar from "../components/shared/ContentActionBar";
import SermonListenButton from "../components/audio/SermonListenButton";
import NewsletterSignup from "../components/newsletter/NewsletterSignup";
import SermonQuiz from "../components/sermon/SermonQuiz";
import SermonFavoriteButton from "../components/sermon/SermonFavoriteButton";

function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?#]+)/);
  return m ? m[1] : null;
}

export default function SermonDetail() {
  const navigate = useNavigate();
  const [sermon, setSermon] = useState(null);
  const [loading, setLoading] = useState(true);

  const params = new URLSearchParams(window.location.search);
  const sermonId = params.get("id");

  useEffect(() => {
    if (!sermonId) { setLoading(false); return; }
    base44.entities.Sermon.filter({ id: sermonId }, "-created_date", 1).then(res => {
      if (res.length > 0) setSermon(res[0]);
      setLoading(false);
    });
  }, [sermonId]);

  if (loading) {
    return (
      <div className="bg-ndfm-dark min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!sermon) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="pt-24 pb-20 px-4 text-center">
          <p className="font-serif text-white/50 text-[18px]">Sermón no encontrado.</p>
          <button onClick={() => navigate(-1)} className="mt-4 font-sans text-ndfm-gold text-[13px] font-bold">← Volver</button>
        </div>
        <Footer />
      </div>
    );
  }

  const ytId = getYouTubeId(sermon.video_url);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <div className="pt-20 lg:pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-[800px] mx-auto">

          {/* Back */}
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-white/45 hover:text-ndfm-gold transition-colors mb-6">
            <ArrowLeft size={14} /> Volver
          </button>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {sermon.series && (
              <span className="inline-block font-sans text-[9px] font-black tracking-[3px] text-ndfm-gold uppercase mb-3 bg-ndfm-gold/10 border border-ndfm-gold/20 px-3 py-1 rounded-full">
                {sermon.series}
              </span>
            )}
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(24px, 5vw, 40px)", lineHeight: 1.1 }}>
              {sermon.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <SermonFavoriteButton sermonId={sermon.id} variant="pill" />
              {sermon.speaker && (
                <span className="flex items-center gap-1.5 font-sans text-[12px] text-ndfm-gold font-semibold">
                  <User size={12} /> {sermon.speaker}
                </span>
              )}
              {sermon.date && (
                <span className="flex items-center gap-1.5 font-sans text-[11px] text-white/40">
                  <Calendar size={11} /> {sermon.date}
                </span>
              )}
              {sermon.duration && (
                <span className="flex items-center gap-1.5 font-sans text-[11px] text-white/40">
                  <Clock size={11} /> {sermon.duration}
                </span>
              )}
              {sermon.category && (
                <span className="flex items-center gap-1.5 font-sans text-[11px] text-white/40">
                  <BookOpen size={11} /> {sermon.category}
                </span>
              )}
            </div>
          </motion.div>

          {/* Video Player */}
          {ytId && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-8">
              <div className="relative rounded-2xl overflow-hidden border border-white/10" style={{ paddingBottom: "56.25%" }}>
                <iframe
                  src={`https://www.youtube.com/embed/${ytId}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </motion.div>
          )}

          {/* Non-YouTube video link */}
          {sermon.video_url && !ytId && (
            <a href={sermon.video_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-ndfm-surface border border-white/10 rounded-2xl p-5 mb-8 hover:border-ndfm-gold/30 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-ndfm-gold/15 flex items-center justify-center shrink-0">
                <Play size={20} className="text-ndfm-gold ml-0.5" />
              </div>
              <div>
                <p className="font-sans text-[13px] font-bold text-white group-hover:text-ndfm-gold transition-colors">Ver Video</p>
                <p className="font-sans text-[11px] text-white/40">Abrir en nueva pestaña</p>
              </div>
              <ExternalLink size={14} className="text-white/20 ml-auto" />
            </a>
          )}

          {/* Audio Player */}
          {sermon.audio_url && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mb-8">
              <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                    <Headphones size={18} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="font-sans text-[13px] font-bold text-white">Escuchar Audio</p>
                    <p className="font-sans text-[10px] text-white/40">{sermon.title}</p>
                  </div>
                </div>
                <audio controls className="w-full" preload="metadata" style={{ height: 44 }}>
                  <source src={sermon.audio_url} type="audio/mpeg" />
                </audio>
              </div>
            </motion.div>
          )}

          {/* Podcast Links */}
          {(sermon.apple_podcast_url || sermon.spotify_url) && (
            <div className="mb-8">
              <PodcastLinks applePodcastUrl={sermon.apple_podcast_url} spotifyUrl={sermon.spotify_url} />
            </div>
          )}

          {/* Key Takeaways */}
          {sermon.key_takeaways?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-8">
              <div className="bg-ndfm-gold/5 border border-ndfm-gold/15 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-1.5 h-6 bg-ndfm-gold rounded-full" />
                  <h2 className="font-serif font-bold text-white text-[20px] flex items-center gap-2">
                    <Flame size={18} className="text-ndfm-gold" /> 7 Puntos Clave
                  </h2>
                </div>
                <ol className="space-y-3">
                  {sermon.key_takeaways.map((t, i) => (
                    <li key={i} className="flex items-start gap-3 font-sans text-[14px] text-white/75 leading-relaxed">
                      <span className="shrink-0 w-7 h-7 rounded-full bg-ndfm-gold/15 text-ndfm-gold font-bold text-[11px] flex items-center justify-center mt-0.5">{i + 1}</span>
                      {t}
                    </li>
                  ))}
                </ol>
              </div>
            </motion.div>
          )}

          {/* AI Summary */}
          {sermon.ai_summary && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-8">
              <div className="bg-ndfm-surface border border-ndfm-gold/15 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-ndfm-gold rounded-full" />
                    <h2 className="font-serif font-bold text-white text-[20px]">Resumen del Sermón</h2>
                  </div>
                  <SermonListenButton sermon={sermon} />
                </div>
                <div
                  className="devocional-clase-content"
                  dangerouslySetInnerHTML={{ __html: sermon.ai_summary }}
                />
              </div>
            </motion.div>
          )}

          {/* PDF */}
          {sermon.pdf_url && (
            <a href={sermon.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-amber-500/8 border border-amber-500/15 rounded-2xl p-5 mb-8 hover:bg-amber-500/12 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                <BookOpen size={18} className="text-amber-400" />
              </div>
              <div>
                <p className="font-sans text-[13px] font-bold text-amber-300">Descargar Bosquejo (PDF)</p>
                <p className="font-sans text-[10px] text-white/40">Ver el bosquejo completo del sermón</p>
              </div>
              <ExternalLink size={14} className="text-amber-400/40 ml-auto" />
            </a>
          )}

          {/* Quiz */}
          {sermon.ai_summary && (
            <div className="mb-8">
              <SermonQuiz sermon={sermon} />
            </div>
          )}

          {/* Newsletter */}
          <div className="mb-8">
            <NewsletterSignup compact />
          </div>

          {/* Action Bar */}
          <div className="pt-6 border-t border-white/5">
            <ContentActionBar
              title={sermon.title}
              shareUrl={`${window.location.origin}/sermon?id=${sermon.id}`}
              textContent={`${sermon.title} — ${sermon.speaker}`}
              pdfUrl={sermon.pdf_url}
              emailSubject={`NDFM Sermón — ${sermon.title}`}
            />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}