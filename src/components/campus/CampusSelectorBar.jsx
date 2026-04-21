import { Building2, Globe } from "lucide-react";

export default function CampusSelectorBar({ campuses, selectedId, onSelect, isMasterAdmin }) {
  return (
    <div className="flex flex-wrap gap-2">
      {isMasterAdmin && (
        <button
          onClick={() => onSelect("all")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-sans text-[12px] font-bold border transition-all ${
            selectedId === "all"
              ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold"
              : "text-white/60 border-white/15 hover:border-ndfm-gold/40 bg-white/5"
          }`}
        >
          <Globe size={14} /> Todos los Campus
        </button>
      )}
      {campuses.map(c => (
        <button
          key={c.id}
          onClick={() => onSelect(c.id)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-sans text-[12px] font-bold border transition-all ${
            selectedId === c.id
              ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold"
              : "text-white/60 border-white/15 hover:border-ndfm-gold/40 bg-white/5"
          }`}
        >
          {c.logo_url ? (
            <img src={c.logo_url} className="w-5 h-5 rounded-full object-cover" alt="" />
          ) : (
            <Building2 size={14} />
          )}
          {c.name}
        </button>
      ))}
    </div>
  );
}