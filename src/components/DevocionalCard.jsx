import React from "react";
import { ChevronDown, ChevronRight, Edit, Trash2 } from "lucide-react";

const CAT_STYLES = {
  General: { border: "border-slate-500/40", bg: "bg-slate-500/10", text: "text-slate-400" },
  Fe: { border: "border-amber-500/40", bg: "bg-amber-500/10", text: "text-amber-400" },
  Esperanza: { border: "border-emerald-500/40", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  Liderazgo: { border: "border-blue-500/40", bg: "bg-blue-500/10", text: "text-blue-400" },
  Matrimonios: { border: "border-pink-500/40", bg: "bg-pink-500/10", text: "text-pink-400" },
  "Jóvenes": { border: "border-cyan-500/40", bg: "bg-cyan-500/10", text: "text-cyan-400" },
  "Propósito": { border: "border-purple-500/40", bg: "bg-purple-500/10", text: "text-purple-400" },
  Sanidad: { border: "border-red-500/40", bg: "bg-red-500/10", text: "text-red-400" },
};

export default function DevocionalCard({ d, isOpen, onToggle, isAdmin, onEdit, onDelete, children }) {
  const cat = d.categoria || "General";
  const style = CAT_STYLES[cat] || CAT_STYLES.General;

  return (
    <div className={`rounded-[1.5rem] overflow-hidden transition-all duration-500 ${isOpen ? `${style.border} border-2 shadow-[0_16px_48px_rgba(0,0,0,0.3)]` : "border border-white/8 hover:border-white/15"}`}>
      {/* Header Image — clickable tile */}
      <div className="relative h-[200px] md:h-[240px] overflow-hidden cursor-pointer" onClick={onToggle}>
        <img
          src={d.image_url || "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=700&q=80"}
          alt={d.title}
          className={`w-full h-full object-cover transition-transform duration-700 ${isOpen ? "scale-105" : "group-hover:scale-105"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/60 to-transparent" />

        {/* Category Badge — top left */}
        <div className="absolute top-4 left-4 z-10">
          <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[10px] font-bold uppercase tracking-[2px] px-4 py-1.5 rounded-full backdrop-blur-md`}>
            {cat}
          </span>
        </div>

        {/* Date — top right */}
        <div className="absolute top-4 right-4 z-10">
          <span className="bg-black/50 backdrop-blur-md text-white/70 font-sans text-[11px] font-bold px-3 py-1.5 rounded-full border border-white/10">
            {d.fecha || d.dia || "Diario"}
          </span>
        </div>

        {/* Admin buttons */}
        {isAdmin && (
          <div className="absolute bottom-16 right-4 z-20 flex gap-2 opacity-0 hover:opacity-100 group-hover:opacity-100 transition-opacity"
            style={{ opacity: undefined }}
            onMouseEnter={e => e.currentTarget.style.opacity = 1}
            onMouseLeave={e => e.currentTarget.style.opacity = 0}>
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
              <span className="text-[24px] mb-2 block">📖</span>
              <h3 className="font-serif font-black text-white text-[22px] md:text-[28px] leading-tight drop-shadow-lg">
                {d.title}
              </h3>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${isOpen ? "bg-ndfm-gold/20 rotate-180" : "bg-white/10"}`}>
              {isOpen ? <ChevronDown size={20} className="text-ndfm-gold" /> : <ChevronRight size={20} className="text-white/60" />}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Content — renders children (the full devotional content) */}
      {isOpen && (
        <div className="bg-[#1C1916]">
          {children}
        </div>
      )}
    </div>
  );
}