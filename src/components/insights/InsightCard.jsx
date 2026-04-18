import { X, Bookmark, BookmarkCheck, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";

const COLOR_MAP = {
  gold:   { bg: "bg-[#D1AB5C]/10", border: "border-[#D1AB5C]/30", accent: "text-[#D1AB5C]", dot: "bg-[#D1AB5C]", glow: "shadow-[0_0_20px_rgba(209,171,92,0.15)]" },
  blue:   { bg: "bg-blue-500/10",   border: "border-blue-500/30",   accent: "text-blue-400",   dot: "bg-blue-400",   glow: "shadow-[0_0_20px_rgba(96,165,250,0.15)]" },
  green:  { bg: "bg-emerald-500/10",border: "border-emerald-500/30",accent: "text-emerald-400",dot: "bg-emerald-400",glow: "shadow-[0_0_20px_rgba(52,211,153,0.15)]" },
  purple: { bg: "bg-purple-500/10", border: "border-purple-500/30", accent: "text-purple-400", dot: "bg-purple-400", glow: "shadow-[0_0_20px_rgba(168,85,247,0.15)]" },
  rose:   { bg: "bg-rose-500/10",   border: "border-rose-500/30",   accent: "text-rose-400",   dot: "bg-rose-400",   glow: "shadow-[0_0_20px_rgba(251,113,133,0.15)]" },
  amber:  { bg: "bg-amber-500/10",  border: "border-amber-500/30",  accent: "text-amber-400",  dot: "bg-amber-400",  glow: "shadow-[0_0_20px_rgba(251,191,36,0.15)]" },
};

const TYPE_LABELS = {
  bible_verse: "📖 Versículo",
  quote: "💬 Reflexión",
  past_note: "📝 Nota Relacionada",
  sermon: "🎙️ Sermón Sugerido",
  devotional: "🕊️ Devocional",
  challenge: "🔥 Desafío",
};

export default function InsightCard({ insight, onDismiss, onToggleSave }) {
  const navigate = useNavigate();
  const c = COLOR_MAP[insight.color_code] || COLOR_MAP.gold;

  return (
    <div className={`relative rounded-2xl ${c.bg} border ${c.border} ${c.glow} p-4 transition-all hover:scale-[1.01]`}>
      {/* Top bar */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${c.dot}`} />
          <span className={`font-sans text-[10px] font-bold uppercase tracking-wider ${c.accent}`}>
            {TYPE_LABELS[insight.type] || insight.type}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onToggleSave(insight.id)}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
          >
            {insight.saved
              ? <BookmarkCheck size={14} className={c.accent} />
              : <Bookmark size={14} className="text-white/30" />
            }
          </button>
          <button
            onClick={() => onDismiss(insight.id)}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
          >
            <X size={14} className="text-white/30" />
          </button>
        </div>
      </div>

      {/* Content */}
      <h4 className="font-serif font-bold text-white text-[15px] leading-snug mb-1">
        {insight.title}
      </h4>
      <p className="font-serif text-white/70 text-[13px] leading-relaxed mb-2">
        {insight.content}
      </p>

      {/* Reference & Link */}
      <div className="flex items-center justify-between">
        {insight.reference && (
          <span className={`font-sans text-[10px] font-semibold ${c.accent}`}>
            {insight.reference}
          </span>
        )}
        {insight.link_to && (
          <button
            onClick={() => { navigate(insight.link_to); window.scrollTo(0, 0); }}
            className={`flex items-center gap-1 font-sans text-[10px] font-bold ${c.accent} hover:underline`}
          >
            Explorar <ExternalLink size={10} />
          </button>
        )}
      </div>
    </div>
  );
}