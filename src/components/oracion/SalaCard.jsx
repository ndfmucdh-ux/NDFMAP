import { Users, Settings, Trash2, ChevronRight } from "lucide-react";
import useLongPressReveal from '@/hooks/useLongPressReveal';
import { CARD, PHOTO, SHADE } from '@/components/home/veritasCard';

const CATEGORY_IMAGES = {
  "Intercesión General": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=80",
  "Sanidad": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80",
  "Familia": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80",
  "Naciones": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
  "Jóvenes": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80",
  "Liderazgo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
  "Avivamiento": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&q=80",
  "Emergencia": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80",
};

/** Prayer room as a Veritas photo card. Admin edit/delete appear on press and hold. */
export default function SalaCard({ sala, onJoin, onEdit, onDelete, isAdmin, isActive }) {
  const tools = useLongPressReveal(Boolean(isAdmin));
  const activeCount = sala.active_users?.length || 0;
  const img = sala.image_url || CATEGORY_IMAGES[sala.category] || CATEGORY_IMAGES["Intercesión General"];

  return (
    <article {...tools.bind}>
      <div role="button" tabIndex={0} onClick={() => { if (!tools.consumed()) onJoin(sala); }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onJoin(sala); } }}
        className={`${CARD} flex min-h-[9rem] cursor-pointer flex-col justify-end p-4 ${isActive ? 'ring-2 ring-[#D9B972]' : ''}`}>
        <img src={img} alt="" loading="lazy" draggable={false} className={PHOTO} />
        <div className={SHADE} />
        <span className="absolute left-3 top-3 z-10 max-w-[60%] truncate rounded-full border border-[#D9B972]/40 bg-black/60 px-2 py-0.5 font-body text-[10px] font-semibold uppercase tracking-wider text-[#D9B972]">{sala.category}</span>
        {activeCount > 0 && (
          <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-body text-[10px] font-semibold text-[#D9B972]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D9B972]" />{activeCount} orando
          </span>
        )}
        <div className="relative flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{sala.name}</h3>
            {sala.description && <p className="mt-1 line-clamp-2 font-body text-[12px] leading-snug text-[#E8E0D0]">{sala.description}</p>}
            <p className="mt-1.5 flex items-center gap-1.5 font-body text-[11px] text-[#D9B972]"><Users size={12} />{activeCount} intercesores activos</p>
          </div>
          <ChevronRight size={20} className="shrink-0 text-[#D9B972]" aria-hidden="true" />
        </div>
      </div>
      {tools.show && (
        <div className="mt-1 flex gap-1">
          <button aria-label="Editar sala" onClick={() => { tools.hide(); onEdit(sala); }} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:text-[#D9B972]"><Settings size={16} /></button>
          <button aria-label="Eliminar sala" onClick={() => { tools.hide(); onDelete(sala); }} className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"><Trash2 size={16} /></button>
        </div>
      )}
    </article>
  );
}