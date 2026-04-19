import { useState } from "react";
import { BookOpen, ChevronUp, Play, Pause, FastForward, Share2, Bookmark, Upload, Wand2, Loader2, FileText, Clock, User, ChevronDown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SummaryShareModal from "./SummaryShareModal";

export default function SermonPdfSummaryCard({ sermon, isAdmin, onUpdated }) {
  const [expanded, setExpanded] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);

  const hasSummary = !!sermon.ai_summary?.trim();
  const hasPdf = !!sermon.pdf_url;

  const handleUploadPdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.Sermon.update(sermon.id, { pdf_url: file_url });
    if (onUpdated) onUpdated({ ...sermon, pdf_url: file_url });
    setUploading(false);
  };

  const generateFromPdf = async () => {
    if (!sermon.pdf_url) return;
    setGenerating(true);
    // Extract text from the uploaded PDF
    const extracted = await base44.integrations.Core.ExtractDataFromUploadedFile({
      file_url: sermon.pdf_url,
      json_schema: {
        type: "object",
        properties: {
          full_text: { type: "string", description: "The complete text content of the sermon PDF" },
          key_verses: { type: "array", items: { type: "string" }, description: "Bible verses mentioned" },
          main_topic: { type: "string", description: "The main topic or theme" },
        }
      }
    });

    const pdfText = extracted?.output?.full_text || JSON.stringify(extracted?.output || "");
    const keyVerses = extracted?.output?.key_verses || [];
    const mainTopic = extracted?.output?.main_topic || "";

    // Generate a rich devotional summary from the extracted content
    const prompt = `Eres un escritor devocional de Nación de Fe Michigan (NDFM). A partir del siguiente contenido COMPLETO de un sermón en PDF, genera un resumen devocional rico y completo en español.

REGLAS DE LENGUAJE:
- Siempre usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO en citas bíblicas textuales.
- Siempre usa "Las Sagradas Escrituras" en lugar de "la Biblia" o "La Palabra de Dios".
- Escribe en español con calidez pastoral y profundidad espiritual.
- NO incluyas la palabra "html" ni ningún tag técnico al inicio.
- Genera SOLO el contenido HTML limpio sin preámbulos.

DATOS DEL SERMÓN:
Título: "${sermon.title}"
Predicador: ${sermon.speaker}
Serie: ${sermon.series || "N/A"}
Fecha: ${sermon.date || "N/A"}
Tema principal: ${mainTopic}
Versículos clave encontrados: ${keyVerses.join(", ") || "No especificados"}

CONTENIDO COMPLETO DEL PDF:
${pdfText.substring(0, 12000)}

Genera un resumen devocional COMPLETO con este formato HTML:

<h3>📖 Versículo Clave</h3>
<blockquote>[El versículo principal del sermón — completo con referencia bíblica exacta. Usa el que más se repite o el que es central al mensaje]</blockquote>

<h3>🎯 Tema Central</h3>
<p>[Un párrafo describiendo el tema principal del sermón y su relevancia espiritual]</p>

<h3>💭 Reflexión del Mensaje</h3>
<p>[3-4 párrafos profundos resumiendo el mensaje completo del sermón, capturando la esencia de la enseñanza, usando "Padre" en vez de "Dios". Incluye las ilustraciones o ejemplos importantes que el predicador usó.]</p>

<h3>🔥 Puntos Clave</h3>
<ul>
<li>[Punto clave 1 — expandido con explicación]</li>
<li>[Punto clave 2 — expandido con explicación]</li>
<li>[Punto clave 3 — expandido con explicación]</li>
<li>[Punto clave 4 si aplica]</li>
<li>[Punto clave 5 si aplica]</li>
</ul>

<h3>📚 Versículos Referenciados</h3>
<ul>
<li>[Cada versículo mencionado en el sermón con su referencia completa]</li>
</ul>

<h3>🙏 Aplicación Práctica</h3>
<p>[2 párrafos con aplicaciones prácticas y concretas para la vida diaria, basadas directamente en la enseñanza]</p>

<h3>✨ Declaración de Fe</h3>
<p>[Una declaración de fe poderosa basada en el tema del sermón, escrita en primera persona]</p>

<h3>🕊️ Oración</h3>
<p>[Una oración completa basada en el mensaje, dirigida al Padre, de al menos 3-4 oraciones]</p>`;

    const result = await base44.integrations.Core.InvokeLLM({ prompt, model: "claude_sonnet_4_6" });
    const cleaned = (typeof result === "string" ? result : "")
      .replace(/^```html\s*/i, "")
      .replace(/```\s*$/i, "")
      .replace(/^\s*html\s*/i, "")
      .trim();
    
    await base44.entities.Sermon.update(sermon.id, { ai_summary: cleaned });
    if (onUpdated) onUpdated({ ...sermon, ai_summary: cleaned, pdf_url: sermon.pdf_url });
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

  const cleanedSummary = (sermon.ai_summary || "")
    .replace(/^```html\s*/i, "")
    .replace(/```\s*$/i, "")
    .replace(/^\s*html\s*/i, "")
    .trim();

  // If no summary and not admin, don't show anything
  if (!hasSummary && !isAdmin) return null;

  return (
    <div className="rounded-[1.5rem] overflow-hidden border border-amber-500/20 bg-gradient-to-b from-amber-500/5 to-transparent">
      {/* Header — always visible */}
      <button
        onClick={() => hasSummary && setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-amber-500/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
            <BookOpen size={16} className="text-ndfm-gold" />
          </div>
          <div className="text-left">
            <span className="font-sans text-[13px] font-bold text-ndfm-gold block leading-tight">
              Resumen Devocional
            </span>
            <span className="font-sans text-[10px] text-white/35">
              {hasPdf ? "Generado desde PDF" : hasSummary ? "Resumen IA" : "Sin resumen aún"}
            </span>
          </div>
        </div>
        {hasSummary && (
          <ChevronDown size={16} className={`text-ndfm-gold transition-transform ${expanded ? "rotate-180" : ""}`} />
        )}
      </button>

      {/* Admin: Upload PDF + Generate buttons */}
      {isAdmin && !hasSummary && (
        <div className="px-5 pb-5 space-y-2">
          <label className="flex items-center justify-center gap-2 w-full bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-xl py-3 cursor-pointer hover:bg-ndfm-gold/15 transition-colors">
            {uploading ? (
              <Loader2 size={14} className="animate-spin text-ndfm-gold" />
            ) : (
              <><Upload size={14} className="text-ndfm-gold" /><span className="font-sans text-[12px] font-bold text-ndfm-gold">Subir PDF del Sermón</span></>
            )}
            <input type="file" className="hidden" accept=".pdf" onChange={handleUploadPdf} />
          </label>
          {hasPdf && (
            <button
              onClick={generateFromPdf}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50"
            >
              {generating ? <><Loader2 size={14} className="animate-spin" /> Analizando PDF...</> : <><Wand2 size={14} /> Generar Resumen desde PDF</>}
            </button>
          )}
        </div>
      )}

      {/* Admin: Already has summary but wants to re-upload or regenerate */}
      {isAdmin && hasSummary && expanded && (
        <div className="px-5 pb-3 flex flex-wrap gap-2">
          <label className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all cursor-pointer">
            {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />} {hasPdf ? "Resubir PDF" : "Subir PDF"}
            <input type="file" className="hidden" accept=".pdf" onChange={handleUploadPdf} />
          </label>
          {hasPdf && (
            <button
              onClick={generateFromPdf}
              disabled={generating}
              className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all"
            >
              {generating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />} Regenerar desde PDF
            </button>
          )}
        </div>
      )}

      {/* Expanded summary content */}
      {expanded && hasSummary && (
        <div className="px-5 pb-6">
          {/* Toolbar */}
          <div className="flex items-center gap-2 flex-wrap mb-5">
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
            <button onClick={() => setShareOpen(true)} className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all">
              <Share2 size={12} /> Compartir
            </button>
            {sermon.pdf_url && (
              <a href={sermon.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all">
                <FileText size={12} /> Ver PDF Original
              </a>
            )}
          </div>

          {/* Summary content */}
          <div className="devocional-clase-content" dangerouslySetInnerHTML={{ __html: cleanedSummary }} />
        </div>
      )}

      {shareOpen && (
        <SummaryShareModal sermon={sermon} summaryHtml={cleanedSummary} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
}