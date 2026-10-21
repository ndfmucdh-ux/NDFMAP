import { Users, Clock, Edit, Trash2, ArrowRight } from 'lucide-react';
import { calmCard, calmPrimary } from '@/components/conectar/connectStyles';

export default function MentorCard({ mentor, isAdmin, onRequest, onEdit, onDelete }) {
  return (
    <article className={`${calmCard} relative flex flex-col overflow-hidden`}>
      {isAdmin && (
        <div className="absolute right-3 top-3 z-10 flex gap-2">
          <button type="button" onClick={onEdit} aria-label="Editar mentor" className="flex h-9 w-9 items-center justify-center rounded-full bg-calm-paper/90 text-calm-ink"><Edit size={14} /></button>
          <button type="button" onClick={onDelete} aria-label="Eliminar mentor" className="flex h-9 w-9 items-center justify-center rounded-full bg-calm-paper/90 text-calm-accent"><Trash2 size={14} /></button>
        </div>
      )}
      <div className="aspect-[4/3] bg-calm-sand">
        {mentor.avatar_url
          ? <img src={mentor.avatar_url} alt={mentor.full_name} className="h-full w-full object-cover" style={{ objectPosition: `center ${mentor.avatar_position_y || 30}%` }} />
          : <div className="flex h-full items-center justify-center"><Users size={44} className="text-calm-line" /></div>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-calm-sage">{mentor.specialties || 'Mentor espiritual'}</p>
        <h3 className="mt-1 font-heading text-xl font-bold text-calm-ink">{mentor.full_name}</h3>
        <p className="mt-2 line-clamp-3 font-body text-sm leading-relaxed text-calm-muted">{mentor.bio || 'Dispuesto a escucharte y acompañarte en tu caminar de fe.'}</p>
        {mentor.availability && <p className="mt-3 flex items-center gap-2 font-body text-xs text-calm-muted"><Clock size={13} className="text-calm-sage" />{mentor.availability}</p>}
        <button type="button" onClick={onRequest} className={`${calmPrimary} mt-5 w-full`}>Solicitar mentoría <ArrowRight size={15} /></button>
      </div>
    </article>
  );
}