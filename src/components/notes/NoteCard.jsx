import { BookOpen, Pin } from 'lucide-react';
import { stripHtml } from './noteCategories';

/** Compact Veritas-style note row. */
export default function NoteCard({ note, onOpen }) {
  const preview = stripHtml(note.content);
  return (
    <button type="button" onClick={onOpen} className="card-soft flex w-full flex-col border-l-4 border-l-calm-sage px-4 py-3 text-left">
      <div className="flex items-center gap-2 text-[11px] text-calm-muted">
        <span className="font-semibold uppercase tracking-wider text-calm-sage">{note.category}</span>
        {note.pinned && <Pin size={12} className="text-calm-accent" aria-label="Fijada" />}
        <span className="ml-auto">{new Date(note.updated_date).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span>
      </div>
      <h3 className="mt-1 line-clamp-1 font-cinzel text-base text-calm-ink">{note.title}</h3>
      {preview && <p className="mt-0.5 line-clamp-2 text-[13px] leading-relaxed text-calm-muted">{preview}</p>}
      {note.verse && <p className="mt-2 flex items-center gap-1.5 text-xs text-calm-accent"><BookOpen size={12} />{note.verse}</p>}
    </button>
  );
}