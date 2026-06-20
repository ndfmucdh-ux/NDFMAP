import { useState } from "react";
import { BookOpen, Wand2, Loader2, ChevronDown, Share2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import SummaryShareModal from "./SummaryShareModal";
import NaturalVoicePlayer from "../NaturalVoicePlayer";
import SermonSectionContent from "./SermonSectionContent";
import { REQUIRED_SECTIONS } from "@/lib/sermonPrompt";
import { isAdminRole } from "@/lib/roles";

const SECTIONS = REQUIRED_SECTIONS.map(s => ({ ...s, tag: "h3" }));

// Extra matchers for legacy sermons that used "Puntos Clave" instead of "Enseñanzas"
const LEGACY_MATCHERS = [
  { match: "Puntos Clave", target: "puntos" },
  { match: "Puntos", target: "puntos" },
];

function parseSections(html) {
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
      let meta = SECTIONS.find(s => text.includes(s.match));
      if (!meta) {
        const legacy = LEGACY_MATCHERS.find(l => text.includes(l.match));
        if (legacy) meta = SECTIONS.find(s => s.id === legacy.target);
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

export default function SermonSummaryCard({ sermon, isAdmin, onSummaryGenerated }) {
  const [generating, setGenerating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);

  const generateSummary = async () => {
    setGenerating(true);
    try {
      const res = await base44.functions.invoke("regenerateSingleSermon", { sermonId: sermon.id });
      if (res.data?.success) {
        const updated = await base44.entities.Sermon.filter({ id: sermon.id }, "-created_date", 1);
        if (updated.length > 0) {
          if (onSummaryGenerated) onSummaryGenerated(updated[0].ai_summary);
        }
        setExpanded(true);
      }
    } catch (err) {
      console.error("Regeneration failed:", err);
    }
    setGenerating(false);
  };

  const cleanedSummary = (sermon.ai_summary || "").replace(/^```html\s*/i, "").replace(/```\s*$/i, "").replace(/^\s*html\s*/i, "").trim();
  const sections = parseSections(cleanedSummary);

  if (!cleanedSummary && !isAdmin) return null;

  return (
    <div className="rounded-2xl overflow-hidden border border-white/[0.08] bg-gradient-to-br from-[#1C1520] to-[#171411] shadow-xl">
      {!cleanedSummary ? (
        <button onClick={generateSummary} disabled={generating} className="w-full flex items-center justify-center gap-2 px-5 py-4 font-sans text-[12px] font-bold text-purple-300 hover:bg-purple-500/10 transition-colors">
          {generating ? <><Loader2 size={14} className="animate-spin" /> Generando...</> : <><Wand2 size={14} /> Generar Resumen IA</>}
        </button>
      ) : (
        <>
          {/* Header bar */}
          <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/[0.03] transition-colors">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/25 to-indigo-500/15 flex items-center justify-center">
                <Sparkles size={14} className="text-purple-400" />
              </div>
              <div className="text-left">
                <span className="font-sans text-[12px] font-bold text-white block leading-tight">Resumen Devocional</span>
                <span className="font-sans text-[9px] text-white/30">{sections.length} secciones · IA</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={(e) => { e.stopPropagation(); setShareOpen(true); }} className="w-7 h-7 rounded-full bg-gradient-to-r from-ndfm-gold/15 to-amber-500/10 border border-ndfm-gold/25 flex items-center justify-center text-ndfm-gold hover:shadow-gold transition-all">
                <Share2 size={12} />
              </button>
              <ChevronDown size={16} className={`text-white/30 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
            </div>
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                <div className="px-5 pb-5">
                  {/* Audio toolbar */}
                  <div className="mb-4">
                    <NaturalVoicePlayer
                      title={sermon.title}
                      htmlContent={cleanedSummary}
                      compact={true}
                      label="Escuchar"
                    />
                  </div>

                  {/* Accordion sections */}
                  <div className="space-y-2">
                   {sections.map((s, i) => {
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
                                  <SermonSectionContent htmlContent={s.content} sectionId={s.id} sermonId={sermon.id} />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  {isAdmin && (
                    <button onClick={generateSummary} disabled={generating} className="mt-4 flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50">
                      {generating ? <><Loader2 size={13} className="animate-spin" /> Regenerando...</> : <><Wand2 size={13} /> Regenerar Resumen IA</>}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
      {shareOpen && <SummaryShareModal sermon={sermon} summaryHtml={cleanedSummary} onClose={() => setShareOpen(false)} />}
    </div>
  );
}