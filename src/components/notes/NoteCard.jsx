import { BookOpen, Pin } from 'lucide-react';
import { stripHtml } from './noteCategories';

/** Compact Veritas-style note row: gold hairline border and glow, gold category. */
export default function NoteCard({ note, onOpen }) {
  const preview = stripHtml(note.content);
  return (
    <button type="button" onClick={onOpen} className="gold-glow flex w-full flex-col rounded-xl border border-[#D9B972]/30 bg-calm-paper px-3.5 py-2.5 text-left">
      <div className="flex items-center gap-2 text-[10px] text-calm-muted">
        <span className="font-semibold uppercase tracking-wider text-[#D9B972]">{note.category}</span>
        {note.pinned && <Pin size={11} className="text-[#D9B972]" aria-label="Fijada" />}
        <span className="ml-auto">{new Date(note.updated_date).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span>
      </div>
      <h3 className="mt-0.5 line-clamp-1 font-display text-[17px] font-medium normal-case tracking-normal text-calm-ink">{note.title}</h3>
      {preview && <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-calm-muted">{preview}</p>}
      {note.verse && <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#D9B972]"><BookOpen size={11} />{note.verse}</p>}
    </button>
  );
}