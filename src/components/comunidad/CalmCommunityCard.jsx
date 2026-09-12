import { Link } from 'react-router-dom';
import { ArrowUpRight, Edit, Trash2 } from 'lucide-react';
export default function CalmCommunityCard({ section, onEdit, onDelete }) {
  return <article className="rounded-2xl border border-calm-line bg-calm-paper p-6 flex flex-col">
    <h2 className="font-display text-3xl">{section.label}</h2><p className="text-sm leading-relaxed text-calm-muted mt-3 mb-5">{section.desc}</p>
    <Link to={section.href} className="mt-auto flex gap-2 items-center text-calm-sage text-sm min-h-11">Explorar <ArrowUpRight size={16} /></Link>
    {onEdit && <div className="flex gap-2 mt-3 border-t border-calm-line pt-3"><button onClick={onEdit} aria-label={`Editar ${section.label}`} className="min-h-11 px-3"><Edit size={16} /></button><button onClick={onDelete} aria-label={`Quitar ${section.label}`} className="min-h-11 px-3"><Trash2 size={16} /></button></div>}
  </article>;
}