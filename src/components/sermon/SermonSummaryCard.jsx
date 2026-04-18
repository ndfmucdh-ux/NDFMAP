import { useState } from "react";
import { BookOpen, Wand2, Loader2, ChevronUp, Play, Pause, FastForward, Share2, QrCode, FileDown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SummaryShareModal from "./SummaryShareModal";

export default function SermonSummaryCard({ sermon, isAdmin, onSummaryGenerated }) {
  const [generating, setGenerating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);

  const generateSummary = async () => {
    setGenerating(true);
    const prompt = `Eres un pastor y escritor devocional cristiano de Nación de Fe Michigan (NDFM). A partir del siguiente sermón, genera un resumen en formato de devocional espiritual en español.

REGLAS IMPORTANTES DE LENGUAJE:
- Siempre usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO cuando cites versículos bíblicos textualmente.
- Siempre usa "Las Sagradas Escrituras" en lugar de "la Biblia" o "La Palabra de Dios".
- Mantén el mismo idioma y esencia del mensaje original. No cambies la teología ni el enfoque del predicador.
- Escribe en español, con calidez pastoral y profundidad espiritual.
- NO incluyas la palabra "html" ni ningún tag técnico al inicio del texto.
- Genera SOLO el contenido HTML limpio sin preámbulos.

Sermón: "${sermon.title}" por ${sermon.speaker}
Serie: ${sermon.series || "N/A"}
Categoría: ${sermon.category || "General"}

Genera el devocional con este formato HTML (sin ningún preámbulo ni la palabra "html"):
<h3>📖 Versículo Clave</h3>
<blockquote>[El versículo principal del sermón con referencia bíblica exacta]</blockquote>

<h3>💭 Reflexión</h3>
<p>[2-3 párrafos resumiendo el mensaje principal del sermón, en tono pastoral y cercano, usando "Padre" en vez de "Dios"]</p>

<h3>🔥 Puntos Clave</h3>
<ul>
<li>[Punto clave 1]</li>
<li>[Punto clave 2]</li>
<li>[Punto clave 3]</li>
</ul>

<h3>🙏 Aplicación Práctica</h3>
<p>[Una aplicación práctica concreta para la vida diaria del creyente]</p>

<h3>✨ Oración</h3>
<p>[Una breve oración basada en el tema del sermón, dirigida al Padre]</p>`;

    const result = await base44.integrations.Core.InvokeLLM({ prompt });
    // Clean any leading "html" or code fence artifacts
    const cleaned = (typeof result === "string" ? result : "")
      .replace(/^```html\s*/i, "")
      .replace(/```\s*$/i, "")
      .replace(/^\s*html\s*/i, "")
      .trim();
    await base44.entities.Sermon.update(sermon.id, { ai_summary: cleaned });
    if (onSummaryGenerated) onSummaryGenerated(cleaned);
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

  // Clean existing summaries of "html" prefix on render
  const cleanedSummary = (sermon.ai_summary || "")
    .replace(/^```html\s*/i, "")
    .replace(/```\s*$/i, "")
    .replace(/^\s*html\s*/i, "")
    .trim();

  if (!cleanedSummary && !isAdmin) return null;

  return (
    <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 overflow-hidden">
      {!cleanedSummary ? (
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
              {/* Toolbar */}
              <div className="flex items-center gap-2 flex-wrap mb-5">
                {/* Audio controls */}
                <div className="flex items-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/20 p-1.5 px-3 rounded-full">
                  <button onClick={toggleTTS} className="w-7 h-7 rounded-full bg-ndfm-gold text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md">
                    {isPlaying ? <Pause size={11} className="fill-current" /> : <Play size={11} className="fill-current ml-0.5" />}
                  </button>
                  <span className="font-sans font-bold text-[9px] text-ndfm-gold uppercase tracking-wider">Audio</span>
                  <div className="w-px h-3.5 bg-ndfm-gold/30" />
                  <button onClick={changeRate} className="text-ndfm-gold font-sans font-bold text-[10px] flex items-center gap-0.5">
                    <FastForward size={11} /> {playbackRate}x
                  </button>
                </div>

                {/* Share / Export buttons */}
                <button
                  onClick={() => setShareOpen(true)}
                  className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all"
                >
                  <Share2 size={12} /> Compartir
                </button>
              </div>

              <div
                className="devocional-clase-content"
                dangerouslySetInnerHTML={{ __html: cleanedSummary }}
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

      {shareOpen && (
        <SummaryShareModal
          sermon={sermon}
          summaryHtml={cleanedSummary}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}