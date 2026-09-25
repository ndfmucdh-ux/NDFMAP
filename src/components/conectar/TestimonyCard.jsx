import { Check, Trash2, Quote } from 'lucide-react';
import useTx from './useTx';

export default function TestimonyCard({ item, isAdmin, onApprove, onDelete }) {
  const tx = useTx();
  return (
    <article className={`relative flex flex-col rounded-2xl border bg-calm-paper p-6 ${item.aprobado ? 'border-calm-line' : 'border-dashed border-calm-accent'}`}>
      <Quote size={22} className="text-calm-sage" aria-hidden="true" />
      <p className="mt-3 flex-1 font-heading text-lg italic leading-relaxed text-calm-ink">{item.texto}</p>
      <div className="mt-5 flex items-center gap-3 border-t border-calm-line pt-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-calm-sand font-body text-sm font-semibold text-calm-sage">{(item.nombre || 'A')[0].toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-body text-sm font-semibold text-calm-ink">{item.nombre}</p>
          <p className="font-body text-xs text-calm-muted">{item.categoria || 'General'}{!item.aprobado && ` · ${tx('Pendiente', 'Pending')}`}</p>
        </div>
        {isAdmin && (
          <div className="flex gap-1">
            {!item.aprobado && <button type="button" onClick={onApprove} aria-label={tx('Aprobar', 'Approve')} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-sage hover:bg-calm-sand"><Check size={16} /></button>}
            <button type="button" onClick={onDelete} aria-label={tx('Eliminar', 'Delete')} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand hover:text-calm-accent"><Trash2 size={16} /></button>
          </div>
        )}
      </div>
    </article>
  );
}