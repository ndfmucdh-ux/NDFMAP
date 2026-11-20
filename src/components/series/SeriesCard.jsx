import { BookOpen, Edit, Trash2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import useLongPressReveal from '@/hooks/useLongPressReveal';
import { CARD, PHOTO, SHADE } from '@/components/home/veritasCard';

/** Sermon series as a home-style photo card. Admins press and hold to reveal edit/delete. */
export default function SeriesCard({ s, isAdmin, onEdit, onDelete }) {
  const tools = useLongPressReveal(isAdmin);
  return (
    <div {...tools.bind}>
      <Link to={`/mensajes?area=mensajes&serie=${encodeURIComponent(s.title)}`} onClick={(e) => { if (tools.consumed()) e.preventDefault(); }} draggable={false}
        className={`${CARD} flex min-h-[9.5rem] flex-col justify-end p-4`}>
        <img src={s.image || 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=70'} alt="" loading="lazy" className={PHOTO} />
        <div className={SHADE} />
        <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-[#D9B972]/40 bg-black/60 px-2 py-0.5 font-body text-[10px] text-[#D9B972]"><BookOpen size={10} />{s.count} mensajes</span>
        <div className="relative flex items-end justify-between gap-3">
          <div className="min-w-0">
            {s.year && <span className="font-body text-[10px] font-semibold uppercase tracking-widest text-[#D9B972]">{s.year}</span>}
            <h3 className="font-display text-xl font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{s.title}</h3>
            {s.description && <p className="mt-1 line-clamp-2 font-body text-[13px] leading-snug text-[#E8E0D0]">{s.description}</p>}
          </div>
          <ChevronRight size={20} className="shrink-0 text-[#D9B972]" aria-hidden="true" />
        </div>
      </Link>
      {tools.show && (
        <div className="mt-1 flex gap-1">
          <button onClick={(e) => { tools.hide(); onEdit(e, s); }} aria-label="Editar serie" className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:text-[#D9B972]"><Edit size={16} /></button>
          <button onClick={(e) => { tools.hide(); onDelete(e, s.id); }} aria-label="Eliminar serie" className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"><Trash2 size={16} /></button>
        </div>
      )}
    </div>
  );
}