import React from "react";
import { ChevronRight, BookOpen, Edit, Trash2 } from "lucide-react";

const CAT_STYLES = {
  General: { border: "border-slate-500/40", bg: "bg-slate-500/10", text: "text-slate-400" },
  Fe: { border: "border-amber-500/40", bg: "bg-amber-500/10", text: "text-amber-400" },
  Esperanza: { border: "border-emerald-500/40", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  Liderazgo: { border: "border-blue-500/40", bg: "bg-blue-500/10", text: "text-blue-400" },
  Matrimonios: { border: "border-pink-500/40", bg: "bg-pink-500/10", text: "text-pink-400" },
  Jóvenes: { border: "border-cyan-500/40", bg: "bg-cyan-500/10", text: "text-cyan-400" },
  Propósito: { border: "border-purple-500/40", bg: "bg-purple-500/10", text: "text-purple-400" },
  Sanidad: { border: "border-red-500/40", bg: "bg-red-500/10", text: "text-red-400" },
};

export default function DevocionalCard({ d, onClick, isAdmin, onEdit, onDelete }) {
  const cat = d.categoria || "General";
  const style = CAT_STYLES[cat] || CAT_STYLES.General;

  // Strip HTML for preview
  const plainText = (d.reflexion || "").replace(/<[^>]+>/g, "").slice(0, 180);

  return (
    <div
      onClick={() => onClick(d)}
      className={`rounded-[1.5rem] overflow-hidden transition-all duration-500 border border-white/8 hover:border-white/20 cursor-pointer group hover:shadow-[0_16px_48px_rgba(0,0,0,0.3)]`}
    >
      {/* Header Image */}
      <div className="relative h-[200px] md:h-[220px] overflow-hidden">
        <img
          src={d.image_url || "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=700&q=80"}
          alt={d.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/60 to-transparent" />

        {/* Category Badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[10px] font-bold uppercase tracking-[2px] px-4 py-1.5 rounded-full backdrop-blur-md`}>
            {cat}
          </span>
        </div>

        {/* Date */}
        <div className="absolute top-4 right-4 z-10">
          <span className="bg-black/50 backdrop-blur-md text-white/70 font-sans text-[11px] font-bold px-3 py-1.5 rounded-full border border-white/10">
            {d.fecha || d.dia || "Diario"}
          </span>
        </div>

        {/* Admin buttons */}
        {isAdmin && (
          <div className="absolute bottom-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={(e) => { e.stopPropagation(); onEdit(d); }} className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg">
              <Edit size={13} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(d.id); }} className="w-8 h-8 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg">
              <Trash2 size={13} />
            </button>
          </div>
        )}

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-10">
          <div className="flex items-end justify-between gap-4">
            <div className="flex-1 min-w-0">
              <span className="text-[20px] mb-1 block">📖</span>
              <h3 className="font-serif font-black text-white text-[20px] md:text-[26px] leading-tight drop-shadow-lg group-hover:text-ndfm-gold transition-colors">
                {d.title}
              </h3>
              {d.subtitulo && (
                <p className="font-serif italic text-white/50 text-[13px] mt-1 truncate">{d.subtitulo}</p>
              )}
            </div>
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold/20 transition-colors">
              <ChevronRight size={20} className="text-white/60 group-hover:text-ndfm-gold transition-colors" />
            </div>
          </div>
        </div>
      </div>

      {/* Preview Content */}
      <div className="bg-[#1C1916] px-6 md:px-8 py-5">
        {d.versiculo && (
          <div className="bg-ndfm-gold/8 border-l-4 border-ndfm-gold rounded-r-xl p-4 mb-4">
            <p className="font-serif italic text-ndfm-gold/80 text-[13px] leading-relaxed line-clamp-2">{d.versiculo}</p>
          </div>
        )}
        <p className="font-serif text-white/50 text-[14px] leading-relaxed line-clamp-3">{plainText}...</p>
        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
          <span className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider">Profundizar en la Palabra →</span>
          {d.published === false && (
            <span className="font-sans text-[9px] font-bold text-yellow-400 bg-yellow-500/15 px-2 py-1 rounded-full uppercase">Borrador</span>
          )}
        </div>
      </div>
    </div>
  );
}