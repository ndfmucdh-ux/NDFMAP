import { Play, Pause, SkipBack, SkipForward, X } from "lucide-react";

const fmt = (sec) => (!sec || isNaN(sec) ? "0:00" : `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`);

export default function AudioPlayerBar({ sermon, audioRef, paused, progress, duration, onToggle, onTime, onEnded, onClose }) {
  const skip = (d) => { if (audioRef.current) audioRef.current.currentTime = Math.min(duration || 0, Math.max(0, audioRef.current.currentTime + d)); };
  const seek = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (audioRef.current && duration) audioRef.current.currentTime = ((e.clientX - r.left) / r.width) * duration;
  };
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-calm-line bg-calm-paper/95 px-4 py-3 shadow-2xl backdrop-blur-xl max-lg:bottom-[54px]">
      <audio ref={audioRef} src={sermon.audio_url} onTimeUpdate={onTime} onEnded={onEnded} />
      <div className="mx-auto flex max-w-[900px] items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate font-body text-sm font-bold text-calm-ink">{sermon.title}</p>
          <p className="font-body text-xs text-calm-sage">{sermon.speaker}</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => skip(-15)} aria-label="Retroceder 15 segundos" className="p-2 text-calm-muted hover:text-calm-ink"><SkipBack size={16} /></button>
          <button type="button" onClick={onToggle} aria-label={paused ? "Reproducir" : "Pausar"} className="flex h-11 w-11 items-center justify-center rounded-full bg-calm-sage text-calm-paper">
            {paused ? <Play size={16} className="ml-0.5" /> : <Pause size={16} />}
          </button>
          <button type="button" onClick={() => skip(30)} aria-label="Avanzar 30 segundos" className="p-2 text-calm-muted hover:text-calm-ink"><SkipForward size={16} /></button>
        </div>
        <div className="hidden min-w-[140px] items-center gap-2 font-body text-xs text-calm-muted sm:flex">
          <span>{fmt(progress)}</span>
          <div onClick={seek} className="h-1.5 flex-1 cursor-pointer rounded-full bg-calm-sand">
            <div className="h-full rounded-full bg-calm-sage" style={{ width: duration ? `${(progress / duration) * 100}%` : "0%" }} />
          </div>
          <span>{fmt(duration)}</span>
        </div>
        <button type="button" onClick={onClose} aria-label="Cerrar reproductor" className="p-2 text-calm-muted hover:text-calm-ink"><X size={16} /></button>
      </div>
    </div>
  );
}