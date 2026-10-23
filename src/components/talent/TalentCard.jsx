import { Mail, Clock } from "lucide-react";
import PrivateImage from "@/components/shared/PrivateImage";

const CAT_ICONS = {
  Musical: "🎵", Media: "📸", "A/V": "🎬", "Artes Creativas": "🎨",
  Enseñanza: "📖", Tecnología: "💻", Logística: "📦", Intercesión: "🙏",
  Niños: "👶", Jóvenes: "🧑‍🤝‍🧑", Cocina: "🍳", Otro: "⭐",
};

export default function TalentCard({ t, onContact, isAdmin, onEdit }) {
  const posY = t.avatar_position_y ?? 30;
  return (
    <div className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl overflow-hidden group hover:border-ndfm-gold/50 transition-all duration-300 shadow-xl flex flex-col">
      {/* Image / Avatar */}
      <div className="h-[160px] relative overflow-hidden bg-gradient-to-br from-ndfm-gold/10 to-ndfm-surface">
        {t.avatar_url ? (
          <PrivateImage src={t.avatar_url} alt={t.user_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" style={{ objectPosition: `center ${posY}%` }} />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-[64px] font-serif font-black text-ndfm-gold/20">{(t.user_name || "?")[0].toUpperCase()}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
        {t.talent_category && (
          <span className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white font-sans text-[10px] font-bold px-3 py-1 rounded-full border border-white/10">
            {CAT_ICONS[t.talent_category] || "⭐"} {t.talent_category}
          </span>
        )}
        {isAdmin && onEdit && (
          <button onClick={(e) => { e.stopPropagation(); onEdit(t); }} className="absolute top-3 right-3 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
            ✏️
          </button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-serif font-black text-white text-[18px] mb-1">{t.user_name}</h3>
        {t.bio && <p className="font-serif text-white/50 text-[12px] leading-relaxed mb-3 line-clamp-2 italic">"{t.bio}"</p>}

        {/* Talents chips */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(t.talents || []).map(talent => (
            <span key={talent} className="bg-ndfm-gold/10 border border-ndfm-gold/20 text-ndfm-gold font-sans text-[9px] font-bold px-2.5 py-1 rounded-full">
              {talent}
            </span>
          ))}
        </div>

        {t.availability && (
          <div className="flex items-center gap-2 font-sans text-[11px] text-white/40 mb-4">
            <Clock size={11} className="text-ndfm-gold" /> {t.availability}
          </div>
        )}

        <div className="mt-auto">
          {onContact && (
            <button onClick={() => onContact(t)} className="w-full flex items-center justify-center gap-2 bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 font-sans font-bold text-[12px] py-3 rounded-xl hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
              <Mail size={13} /> Contactar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}