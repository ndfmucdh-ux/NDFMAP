import { BookOpen, Pin } from 'lucide-react';
import { calmCard } from '@/components/conectar/connectStyles';
import { stripHtml } from './noteCategories';

export default function NoteCard({ note, onOpen }) {
  const preview = stripHtml(note.content);
  return (
    <button type="button" onClick={onOpen} className={`${calmCard} flex w-full flex-col p-5 text-left transition-colors hover:border-calm-sage`}>
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-calm-sand px-2.5 py-0.5 text-[11px] font-semibold text-calm-sage">{note.category}</span>
        {note.pinned && <Pin size={13} className="text-calm-accent" aria-label="Fijada" />}
        <span className="ml-auto text-[11px] text-calm-muted">{new Date(note.updated_date).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span>
      </div>
      <h3 className="mt-3 line-clamp-1 font-heading text-lg font-bold text-calm-ink">{note.title}</h3>
      {preview && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-calm-muted">{preview}</p>}
      {note.verse && <p className="mt-3 flex items-center gap-1.5 text-xs text-calm-sage"><BookOpen size={12} />{note.verse}</p>}
    </button>
  );
}