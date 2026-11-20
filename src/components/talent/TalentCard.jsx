import { Mail, Clock, Pencil } from "lucide-react";
import PrivateImage from "@/components/shared/PrivateImage";
import useLongPressReveal from "@/hooks/useLongPressReveal";

const CAT_ICONS = {
  Musical: "🎵", Media: "📸", "A/V": "🎬", "Artes Creativas": "🎨",
  Enseñanza: "📖", Tecnología: "💻", Logística: "📦", Intercesión: "🙏",
  Niños: "👶", Jóvenes: "🧑‍🤝‍🧑", Cocina: "🍳", Otro: "⭐",
};

/** Volunteer talent card, Veritas style: black-and-white photo, gold chips. Admin edit appears on long-press. */
export default function TalentCard({ t, onContact, isAdmin, onEdit }) {
  const tools = useLongPressReveal(Boolean(isAdmin && onEdit));
  const posY = t.avatar_position_y ?? 30;
  return (
    <div {...tools.bind} className="gold-glow relative flex flex-col overflow-hidden rounded-2xl border border-[#D9B972]/30 bg-[#0d0c0b]">
      <div className="relative h-32 overflow-hidden">
        {t.avatar_url ? (
          <PrivateImage src={t.avatar_url} alt={t.user_name} className="h-full w-full object-cover opacity-70 [filter:grayscale(1)_contrast(1.1)]" style={{ objectPosition: `center ${posY}%` }} />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-6xl text-[#D9B972]/40">{(t.user_name || "?")[0].toUpperCase()}</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0b] via-black/20 to-transparent" />
        {t.talent_category && (
          <span className="absolute left-3 top-3 rounded-full border border-[#D9B972]/40 bg-black/60 px-2 py-0.5 font-body text-[10px] font-semibold text-[#D9B972]">
            {CAT_ICONS[t.talent_category] || "⭐"} {t.talent_category}
          </span>
        )}
        {tools.show && (
          <button onClick={() => { tools.hide(); onEdit(t); }} aria-label="Editar talento" className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-[#D9B972]"><Pencil size={15} /></button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4 pt-1">
        <h3 className="font-display text-lg font-medium normal-case tracking-normal text-[#FAF5EB]">{t.user_name}</h3>
        {t.bio && <p className="mt-0.5 line-clamp-2 font-body text-[12px] italic leading-snug text-[#E8E0D0]/80">"{t.bio}"</p>}
        {!!t.talents?.length && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {t.talents.map(talent => (
              <span key={talent} className="rounded-full border border-[#D9B972]/30 bg-[#D9B972]/10 px-2 py-0.5 font-body text-[10px] font-semibold text-[#D9B972]">{talent}</span>
            ))}
          </div>
        )}
        {t.availability && <div className="mt-2 flex items-center gap-1.5 font-body text-[11px] text-[#E8E0D0]/70"><Clock size={11} className="text-[#D9B972]" /> {t.availability}</div>}
        {onContact && (
          <button onClick={() => onContact(t)} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#D9B972] font-body text-xs font-semibold text-[#1c1a18]">
            <Mail size={13} /> Contactar
          </button>
        )}
      </div>
    </div>
  );
}