import { useState, useEffect, useRef } from "react";
import { Headphones, Play, Pause, SkipBack, SkipForward, X } from "lucide-react";
import ModalPortal from "@/components/shared/ModalPortal";
import useSmoothDrag from "@/hooks/useSmoothDrag";

const RATES = [0.75, 1, 1.25, 1.5];

/** Floating chapter audio: a headphones button that opens a mini player docked above the tab bar. */
export default function BibleAudioPlayer({ bookName, chapter, verses }) {
  const drag = useSmoothDrag("ndfm_audio_btn_pos", { side: "right", bottom: 268 });
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [rate, setRate] = useState(1);
  const live = useRef({ rate: 1, verses });
  live.current = { ...live.current, rate, verses };

  const stop = () => { live.current.token = (live.current.token || 0) + 1; window.speechSynthesis?.cancel(); };

  const speak = (idx) => {
    const { verses: list, rate: r } = live.current;
    if (!window.speechSynthesis || idx < 0 || idx >= list.length) { stop(); setPlaying(false); setIndex(0); return; }
    stop();
    const token = (live.current.token = (live.current.token || 0) + 1);
    const v = list[idx];
    const utt = new SpeechSynthesisUtterance(`Versículo ${v.verse}. ${v.text}`);
    utt.lang = "es-MX";
    utt.rate = r;
    const voice = window.speechSynthesis.getVoices().find((vc) => vc.lang.startsWith("es"));
    if (voice) utt.voice = voice;
    utt.onend = () => { if (live.current.token === token) speak(idx + 1); };
    setIndex(idx);
    setPlaying(true);
    window.speechSynthesis.speak(utt);
  };

  useEffect(() => stop, []);
  useEffect(() => { stop(); setPlaying(false); setIndex(0); }, [bookName, chapter]);

  const toggle = () => { if (playing) { stop(); setPlaying(false); } else speak(index); };
  const changeRate = () => {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    live.current.rate = next;
    setRate(next);
    if (playing) speak(index);
  };
  const close = () => { stop(); setPlaying(false); setIndex(0); setOpen(false); };

  if (!verses.length) return null;
  const progress = ((index + 1) / verses.length) * 100;

  return (
    <ModalPortal lock={false}>
      {!open && (
        <button ref={drag.ref} {...drag.handlers} onClick={() => { if (!drag.wasDragged()) setOpen(true); }} aria-label="Escuchar capítulo"
          className="gold-glow fixed z-[85] flex h-12 w-12 touch-none items-center justify-center rounded-full border border-[#D9B972]/50 bg-calm-paper text-[#D9B972] shadow-soft"
          style={{ [drag.pos.side]: 12, bottom: `calc(env(safe-area-inset-bottom) + ${drag.pos.bottom}px)` }}>
          <Headphones size={20} style={{ color: '#D9B972' }} />
        </button>
      )}
      {open && (
        <div className="fixed inset-x-3 z-[85] mx-auto max-w-md rounded-2xl border border-calm-line bg-calm-paper/95 p-3 shadow-soft backdrop-blur-xl"
          style={{ bottom: "calc(env(safe-area-inset-bottom) + 76px)" }} role="region" aria-label="Reproductor de audio">
          <div className="mb-2 h-1 overflow-hidden rounded-full bg-calm-line">
            <div className="h-full rounded-full bg-calm-gold transition-[width] duration-300" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate font-cinzel text-sm font-semibold text-calm-ink">{bookName} {chapter}</p>
              <p className="font-body text-[11px] text-calm-muted">v. {verses[index]?.verse} / {verses.length}</p>
            </div>
            <button onClick={() => speak(Math.max(0, index - 1))} aria-label="Versículo anterior" className="flex h-11 w-11 items-center justify-center rounded-full text-calm-ink"><SkipBack size={18} /></button>
            <button onClick={toggle} aria-label={playing ? "Pausar" : "Reproducir"} className="flex h-12 w-12 items-center justify-center rounded-full bg-calm-gold text-calm-bg">
              {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
            </button>
            <button onClick={() => speak(index + 1)} aria-label="Siguiente versículo" className="flex h-11 w-11 items-center justify-center rounded-full text-calm-ink"><SkipForward size={18} /></button>
            <button onClick={changeRate} aria-label="Velocidad" className="flex h-11 min-w-11 items-center justify-center rounded-full border border-calm-line px-2 font-body text-xs font-semibold text-calm-ink">{rate}x</button>
            <button onClick={close} aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center rounded-full text-calm-muted"><X size={18} /></button>
          </div>
        </div>
      )}
    </ModalPortal>
  );
}