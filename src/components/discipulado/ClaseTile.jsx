import { Edit, Trash2 } from 'lucide-react';
import useLongPressReveal from '@/hooks/useLongPressReveal';

/** Wraps a class card: admins press and hold to reveal edit/delete. */
export default function ClaseTile({ isAdmin, onEdit, onDelete, children, noun = 'clase' }) {
  const tools = useLongPressReveal(isAdmin);
  return (
    <div {...tools.bind} onClickCapture={(e) => { if (tools.consumed()) { e.stopPropagation(); e.preventDefault(); } }}>
      {children}
      {tools.show && (
        <div className="mt-1 flex gap-1">
          <button type="button" onClick={() => { tools.hide(); onEdit(); }} aria-label={`Editar ${noun}`} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:text-[#D9B972]"><Edit size={16} /></button>
          {onDelete && <button type="button" onClick={() => { tools.hide(); onDelete(); }} aria-label={`Eliminar ${noun}`} className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"><Trash2 size={16} /></button>}
        </div>
      )}
    </div>
  );
}