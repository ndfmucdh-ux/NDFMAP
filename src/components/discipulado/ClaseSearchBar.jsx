import { Search, X } from "lucide-react";

export default function ClaseSearchBar({ value, onChange }) {
  return (
    <div className="relative mb-6">
      <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Buscar por título, nivel o contenido..."
        className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-10 py-3 text-[13px] text-white placeholder:text-white/30 focus:border-ndfm-gold/50 outline-none font-sans"
      />
      {value && (
        <button onClick={() => onChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
          <X size={16} />
        </button>
      )}
    </div>
  );
}