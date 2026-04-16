import React from "react";
import { ChevronUp, Edit, Trash2 } from "lucide-react";

const CAT_STYLES = {
  General: { border: "border-slate-500/40", bg: "bg-slate-500/10", text: "text-slate-400" },
  Fe: { border: "border-amber-500/40", bg: "bg-amber-500/10", text: "text-amber-400" },
  Esperanza: { border: "border-emerald-500/40", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  Liderazgo: { border: "border-blue-500/40", bg: "bg-blue-500/10", text: "text-blue-400" },
  Matrimonios: { border: "border-pink-500/40", bg: "bg-pink-500/10", text: "text-pink-400" },
  "Jóvenes": { border: "border-cyan-500/40", bg: "bg-cyan-500/10", text: "text-cyan-400" },
  "Propósito": { border: "border-purple-500/40", bg: "bg-purple-500/10", text: "text-purple-400" },
  Sanidad: { border: "border-red-500/40", bg: "bg-red-500/10", text: "text-red-400" },
  "In House Ministers": { border: "border-teal-500/40", bg: "bg-teal-500/10", text: "text-teal-400" },
};

const CAT_IMAGES = {
  General: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
  Fe: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=700&q=80",
  Esperanza: "https://images.unsplash.com/photo-1445445290350-18a3b86e0b5a?w=700&q=80",
  Liderazgo: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80",
  Matrimonios: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80",
  "Jóvenes": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  "Propósito": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
  Sanidad: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=700&q=80",
  "In House Ministers": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80",
};

export default function DevocionalCard({ d, isOpen, onToggle, isAdmin, onEdit, onDelete, children }) {
  const cat = d.categoria || "General";
  const style = CAT_STYLES[cat] || CAT_STYLES.General;
  const image = d.image_url || CAT_IMAGES[cat] || CAT_IMAGES.General;

  return (
    <div className={`rounded-[1.5rem] overflow-hidden transition-all duration-500 ${isOpen ? `${style.border} border-2 shadow-[0_16px_48px_rgba(0,0,0,0.3)]` : "border border-white/8 hover:border-white/15"}`}>
      {/* Tile Face — Image + Category + Title only */}
      <div className="relative h-[200px] md:h-[240px] overflow-hidden cursor-pointer group" onClick={onToggle}>
        <img
          src={image}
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

        {/* Admin buttons — top right, on hover */}
        {isAdmin && (
          <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={(e) => { e.stopPropagation(); onEdit(d); }} className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg">
              <Edit size={13} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(d.id); }} className="w-8 h-8 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg">
              <Trash2 size={13} />
            </button>
          </div>
        )}

        {/* Title overlay — bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-10">
          <div className="flex items-end justify-between gap-4">
            <h3 className="font-serif font-black text-white text-[22px] md:text-[28px] leading-tight drop-shadow-lg flex-1">
              {d.title}
            </h3>
            {isOpen && (
              <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 flex items-center justify-center shrink-0">
                <ChevronUp size={20} className="text-ndfm-gold" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isOpen && (
        <div className="bg-[#1C1916]">
          {children}
        </div>
      )}
    </div>
  );
}