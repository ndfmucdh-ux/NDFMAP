import React from "react";
import { ChevronDown, ChevronRight, CheckCircle2, BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ClaseComments from "./discipulado/ClaseComments";
import ClaseQA from "./discipulado/ClaseQA";
import AnimatedIcon from "./AnimatedIcon";
import NaturalVoicePlayer from "./NaturalVoicePlayer";

const ICON_MAP = {
  Sparkles: "✨", Star: "⭐", Shield: "🛡️", Heart: "❤️",
  Flame: "🔥", Users: "👥", Zap: "⚡", Cross: "✝️", BookOpen: "📖"
};

const LEVEL_STYLES = {
  Fundamentos: { border: "border-emerald-500/40", bg: "bg-emerald-500/10", dot: "bg-emerald-500", text: "text-emerald-400", color: "emerald" },
  Crecimiento: { border: "border-sky-500/40", bg: "bg-sky-500/10", dot: "bg-sky-500", text: "text-sky-400", color: "sky" },
  Intermedio: { border: "border-amber-500/40", bg: "bg-amber-500/10", dot: "bg-amber-500", text: "text-amber-400", color: "amber" },
  Avanzado: { border: "border-purple-500/40", bg: "bg-purple-500/10", dot: "bg-purple-500", text: "text-purple-400", color: "purple" },
};

export default function ClaseCard({ cls, isOpen, onToggle, isCompleted, onToggleComplete, user }) {
  const style = LEVEL_STYLES[cls.level] || LEVEL_STYLES.Fundamentos;
  const emoji = ICON_MAP[cls.icon] || "📖";

  return (
    <div className={`rounded-[1.5rem] overflow-hidden transition-all duration-500 ${isOpen ? `${style.border} border-2 shadow-[0_16px_48px_rgba(0,0,0,0.3)]` : "border border-white/8 hover:border-white/15"}`}>
      {/* Header Image */}
      <div className="relative h-[200px] md:h-[240px] overflow-hidden cursor-pointer" onClick={onToggle}>
        <img
          src={cls.image}
          alt={cls.title}
          className={`w-full h-full object-cover transition-transform duration-700 ${isOpen ? "scale-105" : "group-hover:scale-105"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/60 to-transparent" />

        {/* Level Badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[10px] font-bold uppercase tracking-[2px] px-4 py-1.5 rounded-full backdrop-blur-md`}>
            {cls.level}
          </span>
        </div>

        {/* Class Number */}
        <div className="absolute top-4 right-4 z-10">
          <span className="bg-black/50 backdrop-blur-md text-white/70 font-sans text-[11px] font-bold px-3 py-1.5 rounded-full border border-white/10">
            Clase {cls.id}
          </span>
        </div>

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <AnimatedIcon icon={BookOpen} size={16} containerSize="w-9 h-9" gradient={style.color || "gold"} animate={true} rounded="rounded-xl" className="mb-2" />
              <h3 className="font-serif font-black text-white text-[22px] md:text-[28px] leading-tight drop-shadow-lg">
                {cls.title}
              </h3>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${isOpen ? "bg-ndfm-gold/20 rotate-180" : "bg-white/10"}`}>
              {isOpen ? <ChevronDown size={20} className="text-ndfm-gold" /> : <ChevronRight size={20} className="text-white/60" />}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {isOpen && (
        <div className="bg-[#1C1916]">
          <div className="px-6 md:px-10 py-8 md:py-10">
            {/* Audio Player + Complete button */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <NaturalVoicePlayer
                title={cls.title}
                text={cls.content}
                compact={true}
                label="Escuchar Clase"
              />
            </div>
            {user && (
              <div className="flex justify-end mb-4">
                <button
                  onClick={(e) => { e.stopPropagation(); onToggleComplete && onToggleComplete(); }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-sans text-[12px] font-bold transition-all ${isCompleted ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-white/50 border border-white/10 hover:border-ndfm-gold/40 hover:text-ndfm-gold"}`}
                >
                  <CheckCircle2 size={14} />
                  {isCompleted ? "Completada ✓" : "Marcar como completada"}
                </button>
              </div>
            )}
            <div className="clase-content max-w-none">
              <ReactMarkdown
                components={{
                  blockquote: ({ children }) => (
                    <div className="bg-ndfm-gold/8 border-l-4 border-ndfm-gold rounded-r-2xl p-6 mb-8">
                      {children}
                    </div>
                  ),
                  h3: ({ children }) => {
                    const text = String(children);
                    return (
                      <h3 className="font-serif font-black text-ndfm-gold text-[18px] md:text-[20px] mt-10 mb-4 flex items-center gap-3 pb-3 border-b border-ndfm-gold/15">
                        {text}
                      </h3>
                    );
                  },
                  p: ({ children }) => (
                    <p className="font-serif text-white/80 text-[15px] md:text-[16px] leading-[1.9] mb-6">
                      {children}
                    </p>
                  ),
                  strong: ({ children }) => (
                    <strong className="text-ndfm-gold font-bold">{children}</strong>
                  ),
                  ol: ({ children }) => (
                    <ol className="space-y-3 mb-8 list-none counter-reset-item">{children}</ol>
                  ),
                  ul: ({ children }) => (
                    <ul className="space-y-3 mb-8 list-none">{children}</ul>
                  ),
                  li: ({ children }) => (
                    <li className="flex items-start gap-3 bg-white/3 hover:bg-white/5 border border-white/5 rounded-xl px-5 py-3.5 transition-colors">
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
      )}
    </div>
  );
}