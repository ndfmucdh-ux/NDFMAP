import { useRef, useState } from "react";
import { X, CheckCircle2, BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ClaseComments from "./discipulado/ClaseComments";
import ClaseQA from "./discipulado/ClaseQA";
import NaturalVoicePlayer from "./NaturalVoicePlayer";
import ReadingProgress from "./reading/ReadingProgress";

const LEVEL_STYLES = {
  Fundamentos: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/40", dot: "bg-emerald-500" },
  Crecimiento: { bg: "bg-sky-500/10", text: "text-sky-400", border: "border-sky-500/40", dot: "bg-sky-500" },
  Intermedio: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/40", dot: "bg-amber-500" },
  Avanzado: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/40", dot: "bg-purple-500" },
};

export default function ClaseModal({ cls, onClose, isCompleted, onToggleComplete, user }) {
  const [readingMode, setReadingMode] = useState(false);
  const scrollRef = useRef(null);
  if (!cls) return null;

  const style = LEVEL_STYLES[cls.level] || LEVEL_STYLES.Fundamentos;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" style={{ WebkitBackdropFilter: "blur(40px)" }} />
      <div
        className={`relative w-full max-h-[90dvh] overflow-hidden flex flex-col ${readingMode ? "max-w-[760px]" : "max-w-[560px]"}`}
        onClick={e => e.stopPropagation()}
        style={{
          borderRadius: 28,
          background: "linear-gradient(180deg, rgba(42,38,32,0.97) 0%, rgba(24,21,17,0.98) 100%)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
          border: "0.5px solid rgba(209,171,92,0.18)",
        }}
      >
        {/* Hero */}
        <div className={`shrink-0 relative h-[200px] overflow-hidden ${readingMode ? "hidden" : ""}`} style={{ borderRadius: "28px 28px 0 0" }}>
          <img src={cls.image} alt={cls.title} className="w-full h-full object-cover" style={{ filter: "brightness(0.7) saturate(1.3)" }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(24,21,17,0.98)] via-[rgba(24,21,17,0.4)] to-transparent" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[10px] font-bold uppercase tracking-[2px] px-3 py-1 rounded-full backdrop-blur-md`}>
              {cls.level}
            </span>
            <button onClick={onClose} className="w-9 h-9 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white/60 hover:text-white">
              <X size={16} />
            </button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
            <h2 className="font-serif font-black text-white text-[24px] leading-tight">{cls.title}</h2>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          <div className="px-5 py-5">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <NaturalVoicePlayer title={cls.title} text={cls.content} compact={true} label="Escuchar Clase" />
              {user && (
                <button
                  onClick={(e) => { e.stopPropagation(); onToggleComplete && onToggleComplete(); }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-sans text-[12px] font-bold transition-all ${isCompleted ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-white/50 border border-white/10 hover:border-ndfm-gold/40 hover:text-ndfm-gold"}`}
                >
                  <CheckCircle2 size={14} />
                  {isCompleted ? "Completada ✓" : "Completar"}
                </button>
              )}
            </div>

            <div className="devocional-clase-content">
              <ReactMarkdown
                components={{
                  blockquote: ({ children }) => (
                    <div className="bg-ndfm-gold/8 border-l-4 border-ndfm-gold rounded-r-2xl p-6 mb-8">{children}</div>
                  ),
                  h3: ({ children }) => (
                    <h3 className="font-serif font-black text-ndfm-gold text-[18px] mt-10 mb-4 flex items-center gap-3 pb-3 border-b border-ndfm-gold/15">{String(children)}</h3>
                  ),
                  p: ({ children }) => (
                    <p className="font-serif text-white/80 text-[15px] leading-[1.9] mb-6">{children}</p>
                  ),
                  strong: ({ children }) => <strong className="text-ndfm-gold font-bold">{children}</strong>,
                  ul: ({ children }) => <ul className="space-y-3 mb-8 list-none">{children}</ul>,
                  ol: ({ children }) => <ol className="space-y-3 mb-8 list-none">{children}</ol>,
                  li: ({ children }) => (
                    <li className="flex items-start gap-3 bg-white/3 border border-white/5 rounded-xl px-5 py-3.5">
                      <span className="w-6 h-6 rounded-full bg-ndfm-gold/15 text-ndfm-gold flex items-center justify-center shrink-0 mt-0.5 font-sans font-bold text-[11px]">✓</span>
                      <span className="font-sans text-white/75 text-[14px] leading-relaxed">{children}</span>
                    </li>
                  ),
                  hr: () => <div className="my-8 border-t border-white/8" />,
                }}
              >
                {cls.content}
              </ReactMarkdown>
            </div>
          </div>

          <ClaseQA claseId={String(cls.dbId || cls.id)} claseTitle={cls.title} />
          <ClaseComments claseId={String(cls.dbId || cls.id)} />
        </div>
      </div>
    </div>
  );
}