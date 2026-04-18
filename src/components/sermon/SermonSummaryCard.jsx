import { useState } from "react";
import { BookOpen, Wand2, Loader2, ChevronUp, Play, Pause, FastForward, Share, QrCode } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function SermonSummaryCard({ sermon, isAdmin, onSummaryGenerated }) {
  const [generating, setGenerating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const generateSummary = async () => {
    setGenerating(true);
    const prompt = `Eres un pastor y escritor devocional cristiano. A partir del siguiente sermón, genera un resumen en formato de devocional espiritual en español.

Sermón: "${sermon.title}" por ${sermon.speaker}
Serie: ${sermon.series || "N/A"}
Categoría: ${sermon.category || "General"}

Genera el devocional con este formato HTML:
<h3>📖 Versículo Clave</h3>
<blockquote>[El versículo principal del sermón con referencia]</blockquote>

<h3>💭 Reflexión</h3>
<p>[2-3 párrafos resumiendo el mensaje principal del sermón, en tono pastoral y cercano]</p>

<h3>🔥 Puntos Clave</h3>
<ul>
<li>[Punto clave 1]</li>
<li>[Punto clave 2]</li>
<li>[Punto clave 3]</li>
</ul>

<h3>🙏 Aplicación Práctica</h3>
<p>[Una aplicación práctica concreta para la vida diaria del creyente]</p>

<h3>✨ Oración</h3>
<p>[Una breve oración basada en el tema del sermón]</p>

Escribe en español, con calidez pastoral y profundidad espiritual.`;

    const result = await base44.integrations.Core.InvokeLLM({ prompt });
    await base44.entities.Sermon.update(sermon.id, { ai_summary: result });
    if (onSummaryGenerated) onSummaryGenerated(result);
    setGenerating(false);
    setExpanded(true);
  };

  const toggleTTS = () => {
    if (!("speechSynthesis" in window)) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      const text = new DOMParser().parseFromString(sermon.ai_summary || "", "text/html").body.textContent || "";
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "es-ES";
      utt.rate = playbackRate;
      utt.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utt);
      setIsPlaying(true);
    }
  };

  const changeRate = () => {
    const next = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(next);
    if (isPlaying) { window.speechSynthesis.cancel(); setIsPlaying(false); }
  };

  if (!sermon.ai_summary && !isAdmin) return null;

  return (
    <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 overflow-hidden">
      {!sermon.ai_summary ? (
        <button
          onClick={generateSummary}
          disabled={generating}
          className="w-full flex items-center justify-center gap-2 px-5 py-4 font-sans text-[12px] font-bold text-purple-300 hover:bg-purple-500/10 transition-colors"
        >
          {generating ? (
            <><Loader2 size={14} className="animate-spin" /> Generando Resumen IA...</>
          ) : (
            <><Wand2 size={14} /> Generar Resumen Devocional con IA</>
          )}
        </button>
      ) : (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-purple-500/10 transition-colors"
          >
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-purple-400" />
              <span className="font-sans text-[12px] font-bold text-purple-300">Resumen Devocional</span>
            </div>
            <ChevronUp size={16} className={`text-purple-400 transition-transform ${expanded ? "" : "rotate-180"}`} />
          </button>

          {expanded && (
            <div className="px-5 pb-6">
              {/* Audio toolbar */}
              <div className="flex items-center gap-3 bg-ndfm-gold/10 border border-ndfm-gold/20 p-2 px-3 rounded-full mb-5 w-fit">
                <button onClick={toggleTTS} className="w-8 h-8 rounded-full bg-ndfm-gold text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md">
                  {isPlaying ? <Pause size={12} className="fill-current" /> : <Play size={12} className="fill-current ml-0.5" />}
                </button>
                <span className="font-sans font-bold text-[10px] text-ndfm-gold uppercase tracking-wider">Audio</span>
                <div className="w-px h-4 bg-ndfm-gold/30" />
                <button onClick={changeRate} className="text-ndfm-gold font-sans font-bold text-[11px] flex items-center gap-1">
                  <FastForward size={12} /> {playbackRate}x
                </button>
              </div>

              <div
                className="devocional-clase-content"
                dangerouslySetInnerHTML={{ __html: sermon.ai_summary }}
              />

              {isAdmin && (
                <button
                  onClick={generateSummary}
                  disabled={generating}
                  className="mt-4 flex items-center gap-2 font-sans text-[11px] font-bold text-purple-400 hover:text-purple-300 transition-colors"
                >
                  {generating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
                  Regenerar
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}