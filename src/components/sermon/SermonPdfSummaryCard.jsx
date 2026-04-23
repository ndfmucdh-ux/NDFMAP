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
import SermonSectionContent from "./SermonSectionContent";
import { isAdminRole } from "@/lib/roles";
import { REQUIRED_SECTIONS } from "@/lib/sermonPrompt";

const SECTIONS_META = REQUIRED_SECTIONS.map(s => ({ ...s, tag: "h3" }));

const SECT_COLORS = [
  { bg: "from-amber-500/10 to-yellow-500/5", border: "border-amber-400/20", text: "text-amber-400" },
  { bg: "from-violet-500/10 to-purple-500/5", border: "border-violet-400/20", text: "text-violet-400" },
  { bg: "from-rose-500/10 to-pink-500/5", border: "border-rose-400/20", text: "text-rose-400" },
  { bg: "from-emerald-500/10 to-teal-500/5", border: "border-emerald-400/20", text: "text-emerald-400" },
  { bg: "from-sky-500/10 to-blue-500/5", border: "border-sky-400/20", text: "text-sky-400" },
  { bg: "from-fuchsia-500/10 to-purple-500/5", border: "border-fuchsia-400/20", text: "text-fuchsia-400" },
  { bg: "from-teal-500/10 to-cyan-500/5", border: "border-teal-400/20", text: "text-teal-400" },
  { bg: "from-orange-500/10 to-red-500/5", border: "border-orange-400/20", text: "text-orange-400" },
];

const LEGACY_MATCHERS = [
  { match: "Puntos Clave", target: "puntos" },
  { match: "Puntos", target: "puntos" },
];

function parseSectionsFromHtml(html) {
  if (!html) return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const nodes = Array.from(doc.body.children);
  const sections = [];
  let current = null;
  for (const node of nodes) {
    if (node.tagName === "H3") {
      if (current) sections.push(current);
      const text = node.textContent || "";
      let meta = SECTIONS_META.find(s => text.includes(s.match));
      if (!meta) {
        const legacy = LEGACY_MATCHERS.find(l => text.includes(l.match));
        if (legacy) meta = SECTIONS_META.find(s => s.id === legacy.target);
      }
      if (!meta) meta = { id: `s${sections.length}`, emoji: "📌", label: text.replace(/[📖💭🔥🙏✨📌📚🎯🕊️]/g, "").trim() };
      current = { ...meta, label: meta.label || text, content: "" };
    } else if (current) {
      current.content += node.outerHTML;
    }
  }
  if (current) sections.push(current);
  return sections;
}

function SermonParsedSections({ htmlContent, sermonId }) {
  const [activeSection, setActiveSection] = useState(null);
  const sections = parseSectionsFromHtml(htmlContent);
  if (!sections.length) return <div className="devocional-clase-content" dangerouslySetInnerHTML={{ __html: htmlContent }} />;

  return (
    <div className="space-y-2">
      {sections.map((s, i) => {
        const sc = SECT_COLORS[i % SECT_COLORS.length];
        const isOpen = activeSection === i;
        return (
          <div key={i} className={`rounded-xl border transition-all duration-300 overflow-hidden bg-gradient-to-r ${sc.bg} ${isOpen ? `${sc.border} shadow-md` : `${sc.border} opacity-80 hover:opacity-100`}`}>
            <button onClick={() => setActiveSection(isOpen ? null : i)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
              <span className="text-[16px]">{s.emoji}</span>
              <span className={`font-sans text-[12px] font-bold flex-1 ${isOpen ? sc.text : 'text-white'}`}>{s.label}</span>
              <ChevronDown size={14} className={`${sc.text} transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {isOpen && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                  <div className="px-4 pb-4">
                    <SermonSectionContent htmlContent={s.content} sectionId={s.id} sermonId={sermonId} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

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
    try {
      const res = await base44.functions.invoke("regenerateSingleSermon", { sermonId: s.id });
      if (res.data?.success) {
        const updated = await base44.entities.Sermon.filter({ id: s.id });
        if (updated.length > 0 && onUpdated) onUpdated(updated[0]);
        setExpanded(true);
      }
    } catch (err) {
      console.error("Auto-analyze failed:", err);
    }
    setGenerating(false);
  };

  const generateFromPdf = async () => {
    setGenerating(true);
    try {
      const res = await base44.functions.invoke("regenerateSingleSermon", { sermonId: sermon.id });
      if (res.data?.success) {
        // Reload sermon data
        const updated = await base44.entities.Sermon.filter({ id: sermon.id });
        if (updated.length > 0 && onUpdated) onUpdated(updated[0]);
        setExpanded(true);
      }
    } catch (err) {
      console.error("Regeneration failed:", err);
    }
    setGenerating(false);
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
        <div className="flex items-center gap-2">
          {generating && <Loader2 size={14} className="animate-spin text-ndfm-gold" />}
          {hasSummary && (
            <ChevronDown size={16} className={`text-ndfm-gold transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
          )}
        </div>
      </button>

      {/* Admin controls — always visible for admins */}
      {isAdmin && (
        <div className="px-5 pb-4 flex flex-wrap gap-2">
          <label className="flex items-center justify-center gap-1.5 bg-ndfm-gold/10 border border-ndfm-gold/20 hover:bg-ndfm-gold/15 px-4 py-2 rounded-xl cursor-pointer transition-colors">
            {uploading ? <Loader2 size={13} className="animate-spin text-ndfm-gold" /> : <Upload size={13} className="text-ndfm-gold" />}
            <span className="font-sans text-[11px] font-bold text-ndfm-gold">{hasPdf ? "Resubir PDF" : "Subir PDF"}</span>
            <input type="file" className="hidden" accept=".pdf" onChange={handleUploadPdf} />
          </label>
          {hasPdf && (
            <button onClick={generateFromPdf} disabled={generating} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50">
              {generating ? <><Loader2 size={13} className="animate-spin" /> Analizando...</> : <><Wand2 size={13} /> {hasSummary ? "Regenerar IA" : "Generar Resumen"}</>}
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
                    <Flame size={14} /> Puntos de Acción
                  </h4>
                  <ol className="space-y-2">
                    {sermon.key_takeaways.map((t, i) => {
                      const ACTION_COLORS = [
                        { bg: "bg-amber-500/10", border: "border-amber-500/25", numBg: "bg-amber-500/20", numText: "text-amber-400" },
                        { bg: "bg-violet-500/10", border: "border-violet-500/25", numBg: "bg-violet-500/20", numText: "text-violet-400" },
                        { bg: "bg-emerald-500/10", border: "border-emerald-500/25", numBg: "bg-emerald-500/20", numText: "text-emerald-400" },
                        { bg: "bg-rose-500/10", border: "border-rose-500/25", numBg: "bg-rose-500/20", numText: "text-rose-400" },
                        { bg: "bg-sky-500/10", border: "border-sky-500/25", numBg: "bg-sky-500/20", numText: "text-sky-400" },
                        { bg: "bg-fuchsia-500/10", border: "border-fuchsia-500/25", numBg: "bg-fuchsia-500/20", numText: "text-fuchsia-400" },
                        { bg: "bg-teal-500/10", border: "border-teal-500/25", numBg: "bg-teal-500/20", numText: "text-teal-400" },
                      ];
                      const ac = ACTION_COLORS[i % ACTION_COLORS.length];
                      return (
                        <li key={i} className={`flex items-start gap-3 ${ac.bg} border ${ac.border} rounded-xl px-3.5 py-2.5`}>
                          <span className={`shrink-0 w-6 h-6 rounded-full ${ac.numBg} ${ac.numText} font-bold text-[10px] flex items-center justify-center mt-0.5`}>{i + 1}</span>
                          <span className="font-sans text-[13px] text-white/75 leading-relaxed">{t}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              {/* Summary content — parsed into colored sections */}
              <SermonParsedSections htmlContent={cleanedSummary} sermonId={sermon.id} />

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