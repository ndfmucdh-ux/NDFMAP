import { Users, Settings, Trash2 } from "lucide-react";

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

/** Prayer room card: soft surface, photo on top, serif title. */
export default function SalaCard({ sala, onJoin, onEdit, onDelete, isAdmin, isActive }) {
  const activeCount = sala.active_users?.length || 0;
  const img = sala.image_url || CATEGORY_IMAGES[sala.category] || CATEGORY_IMAGES["Intercesión General"];

  return (
    <article onClick={() => onJoin(sala)} className={`card-soft group relative cursor-pointer overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none ${isActive ? 'ring-2 ring-calm-sage' : ''}`}>
      <div className="relative h-32 overflow-hidden">
        <img src={img} alt="" className="h-full w-full object-cover" />
        {activeCount > 0 && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-calm-paper/95 px-3 py-1 font-body text-[11px] font-semibold text-calm-sage shadow-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-calm-sage" />{activeCount} orando
          </span>
        )}
        <span className="absolute right-3 top-3 max-w-[60%] truncate whitespace-nowrap rounded-full bg-calm-paper/95 px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-wider text-calm-ink shadow-sm">{sala.category}</span>
        {isAdmin && (
          <div className="absolute bottom-2 right-2 z-10 flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <button aria-label="Editar sala" onClick={(e) => { e.stopPropagation(); onEdit(sala); }} className="flex h-9 w-9 items-center justify-center rounded-full bg-calm-paper text-calm-ink shadow"><Settings size={14} /></button>
            <button aria-label="Eliminar sala" onClick={(e) => { e.stopPropagation(); onDelete(sala); }} className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white shadow"><Trash2 size={14} /></button>
          </div>
        )}
      </div>
      <div className="p-5">
        <h3 className="font-display text-2xl leading-tight text-calm-ink">{sala.name}</h3>
        {sala.description && <p className="mt-1.5 line-clamp-2 font-body text-sm leading-relaxed text-calm-muted">{sala.description}</p>}
        <p className="mt-3 flex items-center gap-2 font-body text-[13px] text-calm-muted"><Users size={14} className="text-calm-sage" />{activeCount} intercesores activos</p>
      </div>
    </article>
  );
}