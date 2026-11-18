import { useState } from "react";
import { ChevronRight } from "lucide-react";
import CampusMapModal from "./CampusMapModal";

export default function CampusMapPill() {
  const [open, setOpen] = useState(false);

  return (
    <section className="py-3 px-2 lg:px-20 max-w-[1200px] mx-auto">
      <button
        onClick={() => setOpen(true)}
        className="w-full relative overflow-hidden rounded-2xl h-[96px] lg:h-[88px] active:scale-[0.98]"
        style={{
          WebkitTapHighlightColor: "transparent",
          transition: "transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)",
          border: "1px solid rgba(209,171,92,0.25)",
          boxShadow: "0 2px 16px rgba(0,0,0,0.25), 0 0 0 0.5px rgba(209,171,92,0.08)",
        }}
      >
        <img
          src="https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&q=60"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "brightness(0.28)" }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
        <div className="relative z-10 flex items-center h-full px-5 gap-4">
          <div className="flex-1 min-w-0">
            <span className="font-sans font-bold text-on-image text-[17px] tracking-wide block truncate">
              Encuéntranos en Michigan
            </span>
            <span className="font-sans text-[11px] text-white/30 tracking-wide block mt-0.5">
              Mapa y ubicaciones
            </span>
          </div>
          <ChevronRight size={16} className="text-ndfm-gold/30 shrink-0" />
        </div>
      </button>
      <CampusMapModal isOpen={open} onClose={() => setOpen(false)} />
    </section>
  );
}