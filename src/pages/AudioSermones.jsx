import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import ConnectHero from "@/components/conectar/ConnectHero";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import SermonSummaryCard from "../components/sermon/SermonSummaryCard";
import AudioSermonRow from "@/components/audio/AudioSermonRow";
import AudioPlayerBar from "@/components/audio/AudioPlayerBar";
import { calmInput, calmHeroGhost, calmEyebrow } from "@/components/conectar/connectStyles";
import { Headphones, Search, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";

export default function AudioSermones() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [sermons, setSermons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [playing, setPlaying] = useState(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    base44.entities.Sermon.list("-created_date", 200).then(setSermons).finally(() => setLoading(false));
  }, []);

  const q = search.toLowerCase();
  const filtered = sermons.filter(s => !q || [s.title, s.speaker, s.series].some(v => v?.toLowerCase().includes(q)));
  const audioSermons = filtered.filter(s => s.audio_url);
  const videoSermons = filtered.filter(s => !s.audio_url && s.video_url);

  const playSermon = (s) => {
    if (playing?.id === s.id) {
      if (paused) audioRef.current?.play(); else audioRef.current?.pause();
      setPaused(!paused);
      return;
    }
    setPlaying(s); setPaused(false); setProgress(0);
    setTimeout(() => audioRef.current?.play(), 100);
  };
  const updateSummary = (id, summary) => setSermons(prev => prev.map(s => (s.id === id ? { ...s, ai_summary: summary } : s)));

  const renderList = (label, list) => list.length > 0 && (
    <section className="mb-12">
      <h2 className={`${calmEyebrow} mb-5`}>{label}</h2>
      <div className="space-y-4">
        {list.map(s => (
          <div key={s.id} className="space-y-3">
            <AudioSermonRow sermon={s} active={playing?.id === s.id} paused={paused} onPlay={() => playSermon(s)} />
            <SermonSummaryCard sermon={s} isAdmin={isAdmin} onSummaryGenerated={(sum) => updateSummary(s.id, sum)} />
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="sermon-surface min-h-screen bg-calm-bg text-calm-ink">
      <Nav />
      <ConnectHero pageId="audio-sermones" back="/blog-predicaciones" backLabel="Mensajes" tag="Audio & Podcast"
        title="Mensajes en Audio" subtitle="Escucha la Palabra mientras caminas, conduces o descansas."
        image="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1600&q=80">
        <a href="https://podcasts.apple.com" target="_blank" rel="noopener noreferrer" className={calmHeroGhost}><Headphones size={14} /> Apple Podcasts</a>
        <a href="https://open.spotify.com" target="_blank" rel="noopener noreferrer" className={calmHeroGhost}><Headphones size={14} /> Spotify</a>
      </ConnectHero>

      <main className="mx-auto max-w-[900px] px-5 py-10 pb-32">
        <div className="relative mb-10">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar mensajes, predicadores o series" aria-label="Buscar mensajes" className={`${calmInput} pl-11 pr-10`} />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Limpiar búsqueda" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-calm-muted"><X size={14} /></button>}
        </div>
        {loading || filtered.length === 0
          ? <ConnectEmpty loading={loading} icon={Headphones} title="Audios próximamente" text="Pronto encontrarás aquí los mensajes en audio." />
          : <>{renderList("Audio disponible", audioSermons)}{renderList("Solo video", videoSermons)}</>}
      </main>

      {playing && (
        <AudioPlayerBar sermon={playing} audioRef={audioRef} paused={paused} progress={progress} duration={duration}
          onToggle={() => playSermon(playing)}
          onTime={() => { setProgress(audioRef.current?.currentTime || 0); setDuration(audioRef.current?.duration || 0); }}
          onEnded={() => { setPlaying(null); setPaused(false); }}
          onClose={() => { audioRef.current?.pause(); setPlaying(null); setPaused(false); }} />
      )}
      <Footer />
    </div>
  );
}