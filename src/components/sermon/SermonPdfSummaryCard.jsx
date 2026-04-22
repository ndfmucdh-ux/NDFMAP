import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, ChevronDown, Play, Pause, FastForward, Share2, Upload, Wand2,
  Loader2, FileText, Bookmark, BookmarkCheck, Trophy, Mail, Flame, CheckCircle2,
  Star, Sparkles
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import SummaryShareModal from "./SummaryShareModal";
import SummaryActionPoints from "./SummaryActionPoints";
import SermonListenButton from "../audio/SermonListenButton";

export default function SermonPdfSummaryCard({ sermon, isAdmin, onUpdated }) {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [pointsAwarded, setPointsAwarded] = useState(false);
  const [showPointsAnim, setShowPointsAnim] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const hasSummary = !!sermon.ai_summary?.trim();
  const hasPdf = !!sermon.pdf_url;

  // Check bookmark on mount
  useEffect(() => {
    if (!user || !hasSummary) return;
    base44.entities.DevocionalFavorito.filter({ user_email: user.email, devocional_id: `sermon-${sermon.id}` })
      .then(res => { if (res.length > 0) setBookmarked(true); })
      .catch(() => {});
  }, [user, sermon.id, hasSummary]);

  // Award points when reading summary
  useEffect(() => {
    if (!expanded || !hasSummary || !user || pointsAwarded) return;
    const timer = setTimeout(async () => {
      const currentUser = await base44.auth.me();
      const pts = (currentUser.faith_points || 0) + 15;
      await base44.auth.updateMe({ faith_points: pts });
      setPointsAwarded(true);
      setShowPointsAnim(true);
      setTimeout(() => setShowPointsAnim(false), 2500);
    }, 3000);
    return () => clearTimeout(timer);
  }, [expanded, hasSummary, user, pointsAwarded]);

  const handleBookmark = async () => {
    if (!user) return;
    if (bookmarked) {
      const existing = await base44.entities.DevocionalFavorito.filter({ user_email: user.email, devocional_id: `sermon-${sermon.id}` });
      if (existing.length > 0) await base44.entities.DevocionalFavorito.delete(existing[0].id);
      setBookmarked(false);
    } else {
      await base44.entities.DevocionalFavorito.create({ user_email: user.email, devocional_id: `sermon-${sermon.id}`, devocional_title: sermon.title });
      setBookmarked(true);
    }
  };

  const handleEmailSummary = async () => {
    if (!user || !hasSummary || emailing) return;
    setEmailing(true);
    const plainText = new DOMParser().parseFromString(sermon.ai_summary, "text/html").body.textContent || "";
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `📖 Resumen: ${sermon.title} — ${sermon.speaker}`,
      body: `<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:24px;background:#171411;color:#fff;border-radius:16px;border:1px solid rgba(209,171,92,0.3)">
        <h1 style="color:#D1AB5C;font-size:22px;margin-bottom:4px">${sermon.title}</h1>
        <p style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:20px">${sermon.speaker} · ${sermon.date || ""}</p>
        <div style="line-height:1.8;font-size:14px;color:rgba(255,255,255,0.8)">${sermon.ai_summary}</div>
        <hr style="border-color:rgba(209,171,92,0.2);margin:24px 0"/>
        <p style="text-align:center;color:rgba(255,255,255,0.3);font-size:11px">Nación de Fe Michigan — UCDH</p>
      </div>`,
    });
    setEmailing(false);
    setEmailSent(true);
    setTimeout(() => setEmailSent(false), 3000);
  };

  const handleUploadPdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.Sermon.update(sermon.id, { pdf_url: file_url });
    const updatedSermon = { ...sermon, pdf_url: file_url };
    if (onUpdated) onUpdated(updatedSermon);
    setUploading(false);
    // Auto-trigger AI analysis
    autoAnalyzeTranscript(updatedSermon, file_url);
  };

  const autoAnalyzeTranscript = async (s, pdfUrl) => {
    setGenerating(true);
    const extracted = await base44.integrations.Core.ExtractDataFromUploadedFile({
      file_url: pdfUrl,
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

    const prompt = `Eres un escritor devocional de Nación de Fe Michigan (NDFM). A partir del siguiente contenido COMPLETO de un sermón en PDF, genera DOS cosas:

1. Un resumen devocional de AL MENOS 500 PALABRAS (esto es MUY IMPORTANTE — debe ser extenso y rico)
2. Exactamente 7 puntos clave (takeaways) del sermón

REGLAS DE LENGUAJE:
- Siempre usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO en citas bíblicas textuales.
- Siempre usa "Las Sagradas Escrituras" en lugar de "la Biblia" o "La Palabra de Dios".
- Escribe en español con calidez pastoral y profundidad espiritual.
- NO incluyas la palabra "html" ni ningún tag técnico al inicio.
- Genera SOLO JSON válido como respuesta.

DATOS DEL SERMÓN:
Título: "${s.title}"
Predicador: ${s.speaker}
Serie: ${s.series || "N/A"}
Fecha: ${s.date || "N/A"}
Tema principal: ${mainTopic}
Versículos clave encontrados: ${keyVerses.join(", ") || "No especificados"}

CONTENIDO COMPLETO DEL PDF:
${pdfText.substring(0, 12000)}`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      model: "claude_sonnet_4_6",
      response_json_schema: {
        type: "object",
        properties: {
          summary_html: {
            type: "string",
            description: "Resumen devocional en HTML con h3, p, blockquote, ul/li. Mínimo 500 palabras. Secciones: Versículo Clave, Tema Central, Reflexión del Mensaje (3-4 párrafos), Puntos Clave (lista), Versículos Referenciados, Aplicación Práctica, Declaración de Fe, Oración."
          },
          key_takeaways: {
            type: "array",
            items: { type: "string" },
            description: "Exactamente 7 puntos clave (takeaways) del sermón, cada uno en una oración clara y concisa."
          }
        }
      }
    });

    const summaryHtml = (result?.summary_html || "").replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();
    const takeaways = result?.key_takeaways || [];

    await base44.entities.Sermon.update(s.id, { ai_summary: summaryHtml, key_takeaways: takeaways });
    if (onUpdated) onUpdated({ ...s, ai_summary: summaryHtml, key_takeaways: takeaways });
    setGenerating(false);
    setExpanded(true);
  };

  const generateFromPdf = async () => {
    if (!sermon.pdf_url) return;
    setGenerating(true);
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

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un escritor devocional de Nación de Fe Michigan (NDFM). A partir del siguiente contenido COMPLETO de un sermón en PDF, genera DOS cosas:

1. Un resumen devocional de AL MENOS 500 PALABRAS en HTML
2. Exactamente 7 puntos clave (takeaways) del sermón

REGLAS DE LENGUAJE:
- Siempre usa "Padre" o "el Padre" en lugar de "Dios", EXCEPTO en citas bíblicas textuales.
- Siempre usa "Las Sagradas Escrituras" en lugar de "la Biblia" o "La Palabra de Dios".
- Escribe en español con calidez pastoral y profundidad espiritual.

DATOS DEL SERMÓN:
Título: "${sermon.title}"
Predicador: ${sermon.speaker}
Serie: ${sermon.series || "N/A"}
Fecha: ${sermon.date || "N/A"}
Tema principal: ${mainTopic}
Versículos clave: ${keyVerses.join(", ") || "No especificados"}

CONTENIDO DEL PDF:
${pdfText.substring(0, 12000)}`,
      model: "claude_sonnet_4_6",
      response_json_schema: {
        type: "object",
        properties: {
          summary_html: {
            type: "string",
            description: "Resumen devocional en HTML con h3, p, blockquote, ul/li. Mínimo 500 palabras. Secciones: Versículo Clave, Tema Central, Reflexión del Mensaje (3-4 párrafos), Puntos Clave, Versículos Referenciados, Aplicación Práctica, Declaración de Fe, Oración."
          },
          key_takeaways: {
            type: "array",
            items: { type: "string" },
            description: "Exactamente 7 puntos clave del sermón, cada uno en una oración clara y concisa."
          }
        }
      }
    });

    const cleaned = (result?.summary_html || "").replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();
    const takeaways = result?.key_takeaways || [];
    
    await base44.entities.Sermon.update(sermon.id, { ai_summary: cleaned, key_takeaways: takeaways });
    if (onUpdated) onUpdated({ ...sermon, ai_summary: cleaned, key_takeaways: takeaways, pdf_url: sermon.pdf_url });
    setGenerating(false);
    setExpanded(true);
  };

  const toggleTTS = () => {
    if (!("speechSynthesis" in window)) return;
    if (isPlaying) { window.speechSynthesis.cancel(); setIsPlaying(false); }
    else {
      const text = new DOMParser().parseFromString(sermon.ai_summary || "", "text/html").body.textContent || "";
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "es-ES"; utt.rate = playbackRate;
      utt.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utt); setIsPlaying(true);
    }
  };

  const changeRate = () => {
    const next = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(next);
    if (isPlaying) { window.speechSynthesis.cancel(); setIsPlaying(false); }
  };

  const cleanedSummary = (sermon.ai_summary || "")
    .replace(/^```html\s*/i, "").replace(/```\s*$/i, "").replace(/^\s*html\s*/i, "").trim();

  if (!hasSummary && !isAdmin) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-[1.5rem] overflow-hidden border border-amber-500/20 bg-gradient-to-b from-amber-500/5 to-transparent relative"
    >
      {/* Points animation */}
      <AnimatePresence>
        {showPointsAnim && (
          <motion.div
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: 1, y: -30, scale: 1 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 1.5 }}
            className="absolute top-2 right-4 z-50 flex items-center gap-1.5 bg-ndfm-gold/90 text-ndfm-dark font-sans font-black text-[12px] px-3 py-1.5 rounded-full shadow-gold"
          >
            <Star size={12} className="fill-current" /> +15 Puntos de Fe
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <button
        onClick={() => hasSummary && setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-amber-500/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center"
          >
            <BookOpen size={16} className="text-ndfm-gold" />
          </motion.div>
          <div className="text-left">
            <span className="font-sans text-[13px] font-bold text-ndfm-gold block leading-tight">
              Resumen Devocional
            </span>
            <span className="font-sans text-[10px] text-white/35">
              {hasPdf ? "Generado desde PDF" : hasSummary ? "Resumen IA" : "Sin resumen aún"}
              {pointsAwarded && <span className="text-ndfm-gold ml-1">· ✓ Leído</span>}
            </span>
          </div>
        </div>
        {hasSummary && (
          <ChevronDown size={16} className={`text-ndfm-gold transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
        )}
      </button>

      {/* Admin: Upload + Generate */}
      {isAdmin && !hasSummary && (
        <div className="px-5 pb-5 space-y-2">
          <label className="flex items-center justify-center gap-2 w-full bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-xl py-3 cursor-pointer hover:bg-ndfm-gold/15 transition-colors">
            {uploading ? <Loader2 size={14} className="animate-spin text-ndfm-gold" /> : <><Upload size={14} className="text-ndfm-gold" /><span className="font-sans text-[12px] font-bold text-ndfm-gold">Subir PDF del Sermón</span></>}
            <input type="file" className="hidden" accept=".pdf" onChange={handleUploadPdf} />
          </label>
          {hasPdf && (
            <button onClick={generateFromPdf} disabled={generating} className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50">
              {generating ? <><Loader2 size={14} className="animate-spin" /> Analizando PDF...</> : <><Wand2 size={14} /> Generar Resumen desde PDF</>}
            </button>
          )}
        </div>
      )}

      {/* Admin: Regenerate controls */}
      {isAdmin && hasSummary && expanded && (
        <div className="px-5 pb-3 flex flex-wrap gap-2">
          <label className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all cursor-pointer">
            {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />} {hasPdf ? "Resubir PDF" : "Subir PDF"}
            <input type="file" className="hidden" accept=".pdf" onChange={handleUploadPdf} />
          </label>
          {hasPdf && (
            <button onClick={generateFromPdf} disabled={generating} className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all">
              {generating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />} Regenerar
            </button>
          )}
        </div>
      )}

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && hasSummary && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-6">
              {/* Toolbar */}
              <div className="flex items-center gap-2 flex-wrap mb-5">
                <SermonListenButton sermon={sermon} />

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleBookmark}
                  className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all ${bookmarked ? "bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold" : "bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/30 hover:text-ndfm-gold"}`}
                >
                  {bookmarked ? <BookmarkCheck size={12} /> : <Bookmark size={12} />} {bookmarked ? "Guardado" : "Guardar"}
                </motion.button>

                <button onClick={() => setShareOpen(true)} className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all">
                  <Share2 size={12} /> Compartir
                </button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleEmailSummary}
                  disabled={emailing}
                  className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all ${emailSent ? "bg-green-500/15 border-green-500/30 text-green-400" : "bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/30 hover:text-ndfm-gold"}`}
                >
                  {emailing ? <Loader2 size={12} className="animate-spin" /> : emailSent ? <><CheckCircle2 size={12} /> Enviado</> : <><Mail size={12} /> Email</>}
                </motion.button>

                {sermon.pdf_url && (
                  <a href={sermon.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:border-ndfm-gold/30 text-white/60 hover:text-ndfm-gold px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all">
                    <FileText size={12} /> PDF
                  </a>
                )}
              </div>

              {/* Key Takeaways */}
              {sermon.key_takeaways?.length > 0 && (
                <div className="mb-6 bg-ndfm-gold/5 border border-ndfm-gold/15 rounded-2xl p-5">
                  <h4 className="font-sans text-[11px] font-black tracking-[2px] text-ndfm-gold uppercase mb-3 flex items-center gap-2">
                    <Flame size={14} /> 7 Puntos Clave
                  </h4>
                  <ol className="space-y-2">
                    {sermon.key_takeaways.map((t, i) => (
                      <li key={i} className="flex items-start gap-3 font-sans text-[13px] text-white/75 leading-relaxed">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-ndfm-gold/15 text-ndfm-gold font-bold text-[10px] flex items-center justify-center mt-0.5">{i + 1}</span>
                        {t}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Summary content */}
              <div className="devocional-clase-content" dangerouslySetInnerHTML={{ __html: cleanedSummary }} />

              {/* Action Points Section */}
              <SummaryActionPoints sermon={sermon} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {shareOpen && <SummaryShareModal sermon={sermon} summaryHtml={cleanedSummary} onClose={() => setShareOpen(false)} />}
    </motion.div>
  );
}