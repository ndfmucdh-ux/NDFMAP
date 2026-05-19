import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Edit, Trash2, ArrowRight, X } from "lucide-react";

export default function MinistryTile({ name, description, image, href, isAdmin, onEdit, onDelete }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const fallbackImg = "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80";

  return (
    <>
      <button
        onClick={() => setExpanded(true)}
        className="relative h-[180px] md:h-[220px] rounded-2xl overflow-hidden group border border-white/8 hover:border-ndfm-gold/30 transition-all cursor-pointer text-left"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <img src={image || fallbackImg} alt={name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/50 to-transparent" />

        {isAdmin && (
          <div className="absolute top-3 right-3 z-20 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <span onClick={(e) => { e.stopPropagation(); onEdit(e); }} className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center text-ndfm-dark hover:bg-white cursor-pointer"><Edit size={12} /></span>
            <span onClick={(e) => { e.stopPropagation(); onDelete(e); }} className="w-7 h-7 rounded-full bg-red-500/80 flex items-center justify-center text-white hover:bg-red-500 cursor-pointer"><Trash2 size={12} /></span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 z-10">
          <h3 className="font-serif font-bold text-white text-[16px] md:text-[20px] leading-tight group-hover:text-ndfm-gold transition-colors">
            {name}
          </h3>
          {description && (
            <p className="font-sans text-white/40 text-[11px] mt-1 line-clamp-2">{description}</p>
          )}
        </div>
      </button>

      {/* Expanded Modal */}
      {expanded && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3" onClick={() => setExpanded(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" style={{ WebkitBackdropFilter: "blur(40px)" }} />
          <div
            className="relative w-full max-w-[480px] overflow-hidden flex flex-col"
            onClick={e => e.stopPropagation()}
            style={{
              borderRadius: 28,
              background: "linear-gradient(180deg, rgba(42,38,32,0.97) 0%, rgba(24,21,17,0.98) 100%)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
              border: "0.5px solid rgba(209,171,92,0.18)",
            }}
          >
            {/* Hero */}
            <div className="relative h-[220px] shrink-0 overflow-hidden" style={{ borderRadius: "28px 28px 0 0" }}>
              <img src={image || fallbackImg} alt={name} className="w-full h-full object-cover" style={{ filter: "brightness(0.7) saturate(1.3)" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(24,21,17,0.98)] via-[rgba(24,21,17,0.3)] to-transparent" />
              <button onClick={() => setExpanded(false)} className="absolute top-4 right-4 z-10 w-9 h-9 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white/60 hover:text-white">
                <X size={16} />
              </button>
              <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
                <h2 className="font-serif font-black text-white text-[26px] leading-tight">{name}</h2>
              </div>
            </div>

            {/* Description */}
            <div className="px-6 py-6">
              {description && (
                <p className="font-sans text-white/60 text-[14px] leading-relaxed mb-6">{description}</p>
              )}
              <button
                onClick={() => { setExpanded(false); navigate(href); window.scrollTo(0, 0); }}
                className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-2xl shadow-gold hover:bg-ndfm-gold-light transition-all"
              >
                Visitar Ministerio <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}