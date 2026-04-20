import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import EditableHeader from "../components/EditableHeader";
import PodcastLinks from "../components/sermon/PodcastLinks";
import SermonSummaryCard from "../components/sermon/SermonSummaryCard";
import { Headphones, Play, Pause, Search, X, Clock, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import InsightTriggerButton from "../components/insights/InsightTriggerButton";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function AudioSermones() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [sermons, setSermons] = useState([]);
  const [search, setSearch] = useState("");
  const [playing, setPlaying] = useState(null);
  const [paused, setPaused] = useState(false);
  const audioRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    base44.entities.Sermon.list("-created_date", 200).then(setSermons).catch(() => {});
  }, []);

  const q = search.toLowerCase();
  const filtered = sermons.filter(
    (s) => !q || s.title?.toLowerCase().includes(q) || s.speaker?.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q)
  );

  // Separate sermons with audio from video-only
  const audioSermons = filtered.filter((s) => s.audio_url);
  const videoSermons = filtered.filter((s) => !s.audio_url && s.video_url);

  const playSermon = (s) => {
    if (playing?.id === s.id && !paused) {
      audioRef.current?.pause();
      setPaused(true);
      return;
    }
    if (playing?.id === s.id && paused) {
      audioRef.current?.play();
      setPaused(false);
      return;
    }
    setPlaying(s);
    setPaused(false);
    setProgress(0);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play();
      }
    }, 100);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const seekTo = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    if (audioRef.current && duration) {
      audioRef.current.currentTime = pct * duration;
    }
  };

  const fmtTime = (sec) => {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleSummaryUpdate = (sermonId, summary) => {
    setSermons((prev) => prev.map((s) => (s.id === sermonId ? { ...s, ai_summary: summary } : s)));
  };

  // Global podcast links (admin can set in PageSetting or we show defaults)
  const globalApple = "";
  const globalSpotify = "";

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader
          pageId="audio-sermones"
          icon={Headphones}
          defaultTag="PODCAST & AUDIO"
          defaultTitle="Sermones en Audio"
          defaultSubtitle="Escucha los mensajes que transforman vidas. Disponible en tu plataforma favorita."
          defaultImage="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1600&q=80"
        />

        {/* Global Podcast Buttons */}
        <div className="relative z-10 max-w-[500px] mx-auto mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://podcasts.apple.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#D156C1]/20 to-[#9B59B6]/20 border border-[#D156C1]/30 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full hover:from-[#D156C1]/30 hover:to-[#9B59B6]/30 transition-all shadow-lg"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#D156C1"><path d="M5.34 0A5.328 5.328 0 000 5.34v13.32A5.328 5.328 0 005.34 24h13.32A5.328 5.328 0 0024 18.66V5.34A5.328 5.328 0 0018.66 0H5.34zm6.66 2.94c4.35 0 7.98 3.21 8.04 7.23.02 1.17-.24 2.31-.72 3.36-.21.45-.48.87-.78 1.26-.18.24-.54.27-.78.09-.24-.18-.27-.54-.09-.78.24-.33.45-.69.63-1.08.42-.9.63-1.86.63-2.85-.06-3.45-3.21-6.3-7.05-6.3s-7.01 2.85-7.05 6.3c0 .99.21 1.95.63 2.85.18.39.39.75.63 1.08.18.24.15.6-.09.78-.24.18-.6.15-.78-.09-.3-.39-.57-.81-.78-1.26a8.22 8.22 0 01-.72-3.36c.06-4.02 3.69-7.23 8.04-7.23zm0 3.33c2.79 0 5.07 2.04 5.16 4.65.03.78-.15 1.53-.48 2.22-.15.3-.33.57-.54.84-.18.24-.54.27-.78.09-.24-.18-.27-.54-.09-.78.15-.21.3-.42.42-.66.27-.57.39-1.17.39-1.71-.06-2.1-1.98-3.78-4.32-3.78S7.74 8.82 7.68 10.92c0 .54.12 1.14.39 1.71.12.24.27.45.42.66.18.24.15.6-.09.78-.24.18-.6.15-.78-.09-.21-.27-.39-.54-.54-.84-.33-.69-.51-1.44-.48-2.22.09-2.61 2.37-4.65 5.16-4.65zm-.15 4.98c.81 0 1.47.66 1.47 1.47 0 .54-.3 1.02-.72 1.29l.87 4.89c.06.36-.18.69-.54.69h-2.16c-.36 0-.6-.33-.54-.69l.87-4.89c-.42-.27-.72-.75-.72-1.29 0-.81.66-1.47 1.47-1.47z"/></svg>
            Apple Podcasts
          </a>
          <a
            href="https://open.spotify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#1DB954]/20 to-[#1DB954]/10 border border-[#1DB954]/30 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full hover:from-[#1DB954]/30 hover:to-[#1DB954]/20 transition-all shadow-lg"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1DB954"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
            Spotify
          </a>
        </div>
      </section>

      <div className="px-6 lg:px-20 max-w-[900px] mx-auto pt-8">
        <MinistryDailyQuest
          ministryId="audio-sermones"
          questTitle="Escucha la Palabra"
          questDescription="Escucha un sermón en audio mientras caminas o conduces"
          xpReward={20}
        />
      </div>

      {/* Search */}
      <div className="px-6 lg:px-20 py-6 bg-ndfm-dark border-b border-white/5">
        <div className="max-w-[900px] mx-auto relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar sermones..."
            className="w-full pl-11 pr-10 py-3 font-serif text-[14px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Audio Sermons List */}
      <section className="py-10 px-6 lg:px-20">
        <div className="max-w-[900px] mx-auto">
          {audioSermons.length > 0 && (
            <>
              <h2 className="font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-6">
                <Headphones size={12} className="inline mr-2" />
                AUDIO DISPONIBLE
              </h2>
              <div className="space-y-4 mb-14">
                {audioSermons.map((s) => {
                  const isActive = playing?.id === s.id;
                  return (
                    <div key={s.id} className="space-y-3">
                      <div
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                          isActive
                            ? "bg-ndfm-gold/10 border-ndfm-gold/30"
                            : "bg-ndfm-surface border-white/8 hover:border-white/15"
                        }`}
                      >
                        {/* Thumbnail */}
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0">
                          <img
                            src={s.thumbnail || "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=200&q=60"}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                          <button
                            onClick={() => playSermon(s)}
                            className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/30 transition-colors"
                          >
                            {isActive && !paused ? (
                              <Pause size={20} className="text-white fill-white" />
                            ) : (
                              <Play size={20} className="text-white fill-white ml-0.5" />
                            )}
                          </button>
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-serif font-bold text-white text-[15px] leading-tight truncate">{s.title}</h3>
                          <p className="font-sans text-[12px] text-ndfm-gold font-semibold">{s.speaker}</p>
                          <div className="flex items-center gap-3 mt-1">
                            {s.series && <span className="font-sans text-[10px] text-white/35">{s.series}</span>}
                            {s.duration && (
                              <span className="font-sans text-[10px] text-white/35 flex items-center gap-1">
                                <Clock size={9} /> {s.duration}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Podcast Links */}
                        <PodcastLinks applePodcastUrl={s.apple_podcast_url} spotifyUrl={s.spotify_url} className="hidden md:flex" />
                      </div>

                      {/* Mobile podcast links */}
                      <PodcastLinks applePodcastUrl={s.apple_podcast_url} spotifyUrl={s.spotify_url} className="md:hidden pl-4" />

                      {/* AI Summary Card */}
                      <SermonSummaryCard
                        sermon={s}
                        isAdmin={isAdmin}
                        onSummaryGenerated={(summary) => handleSummaryUpdate(s.id, summary)}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Video-only Sermons (no audio URL) */}
          {videoSermons.length > 0 && (
            <>
              <h2 className="font-sans text-[10px] font-bold tracking-[3px] text-white/40 uppercase mb-6">
                <Play size={12} className="inline mr-2" />
                SOLO VIDEO
              </h2>
              <div className="space-y-3">
                {videoSermons.map((s) => (
                  <div key={s.id} className="space-y-3">
                    <a
                      href={s.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 p-4 rounded-2xl bg-ndfm-surface border border-white/8 hover:border-white/15 transition-all"
                    >
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0">
                        <img
                          src={s.thumbnail || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&q=60"}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <Play size={18} className="text-white fill-white ml-0.5" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif font-bold text-white text-[15px] leading-tight truncate">{s.title}</h3>
                        <p className="font-sans text-[12px] text-ndfm-gold font-semibold">{s.speaker}</p>
                        <div className="flex items-center gap-3 mt-1">
                          {s.date && <span className="font-sans text-[10px] text-white/35">{s.date}</span>}
                          {s.duration && (
                            <span className="font-sans text-[10px] text-white/35 flex items-center gap-1">
                              <Clock size={9} /> {s.duration}
                            </span>
                          )}
                        </div>
                      </div>
                    </a>

                    {/* AI Summary Card for video sermons too */}
                    <SermonSummaryCard
                      sermon={s}
                      isAdmin={isAdmin}
                      onSummaryGenerated={(summary) => handleSummaryUpdate(s.id, summary)}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <Headphones size={48} className="text-white/15 mx-auto mb-4" />
              <p className="font-serif text-white/35 text-[18px]">No se encontraron sermones.</p>
            </div>
          )}
        </div>
      </section>

      {/* Sticky Audio Player */}
      {playing && (
        <div className="fixed bottom-0 max-lg:bottom-[54px] left-0 right-0 z-[50] bg-[rgba(15,13,11,0.97)] backdrop-blur-xl border-t border-ndfm-gold/20 px-4 py-3 shadow-2xl" style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}>
          <audio
            ref={audioRef}
            src={playing.audio_url}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => { setPlaying(null); setPaused(false); }}
          />
          <div className="max-w-[900px] mx-auto flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
              <img src={playing.thumbnail || "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=100&q=60"} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-bold text-white text-[12px] truncate">{playing.title}</p>
              <p className="font-sans text-[10px] text-ndfm-gold">{playing.speaker}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { if (audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 15); }} className="p-1.5 text-white/50 hover:text-white">
                <SkipBack size={16} />
              </button>
              <button onClick={() => playSermon(playing)} className="w-10 h-10 rounded-full bg-ndfm-gold text-ndfm-dark flex items-center justify-center shadow-gold">
                {paused ? <Play size={16} className="ml-0.5" /> : <Pause size={16} />}
              </button>
              <button onClick={() => { if (audioRef.current) audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 30); }} className="p-1.5 text-white/50 hover:text-white">
                <SkipForward size={16} />
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[10px] text-white/40 font-sans min-w-[100px]">
              <span>{fmtTime(progress)}</span>
              <div className="flex-1 h-1 bg-white/10 rounded-full cursor-pointer relative" onClick={seekTo}>
                <div className="h-full bg-ndfm-gold rounded-full" style={{ width: duration ? `${(progress / duration) * 100}%` : "0%" }} />
              </div>
              <span>{fmtTime(duration)}</span>
            </div>
            <button onClick={() => { audioRef.current?.pause(); setPlaying(null); setPaused(false); }} className="p-1.5 text-white/30 hover:text-white">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <InsightTriggerButton contextType="audio_sermons" contextData="" />
      <Footer />
    </div>
  );
}