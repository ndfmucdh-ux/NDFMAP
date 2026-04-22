import { Volume2, Pause } from "lucide-react";
import { useAudioPlayer } from "@/context/AudioPlayerContext";

export default function SermonListenButton({ sermon }) {
  const { currentSermon, playing, paused, playSermon, togglePlayPause } = useAudioPlayer();
  const isThisPlaying = currentSermon?.id === sermon.id && playing;

  if (!sermon.ai_summary?.trim()) return null;

  const handleClick = (e) => {
    e.stopPropagation();
    if (isThisPlaying) {
      togglePlayPause();
    } else {
      playSermon(sermon);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all border ${
        isThisPlaying && !paused
          ? "bg-ndfm-gold/20 border-ndfm-gold/40 text-ndfm-gold"
          : "bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/30 hover:text-ndfm-gold"
      }`}
    >
      {isThisPlaying && !paused ? <Pause size={11} /> : <Volume2 size={11} />}
      {isThisPlaying && !paused ? "Escuchando" : "Escuchar"}
    </button>
  );
}