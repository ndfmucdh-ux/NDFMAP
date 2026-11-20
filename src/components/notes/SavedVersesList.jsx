import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const parse = (raw, fallback) => { try { return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } };

/** Saved and highlighted Bible verses (stored on the user), shown inside the notes library. */
export default function SavedVersesList({ user, mode, search }) {
  const { data = [], isPending } = useQuery({
    queryKey: ['saved-verses', user.email, mode],
    queryFn: async () => {
      const me = await base44.auth.me();
      const saved = parse(me.bible_saved, []);
      if (mode === 'saved') return saved;
      const marks = parse(me.bible_highlights, {});
      return Object.keys(marks).map((id) => {
        const [version, bookId, chapter, verse] = id.split('-');
        return { id, version, bookId: Number(bookId), chapter: Number(chapter), verseNum: Number(verse), color: marks[id], text: saved.find((s) => s.id === id)?.text || '', bookName: saved.find((s) => s.id === id)?.bookName || '' };
      });
    },
  });
  const term = (search || '').trim().toLowerCase();
  const rows = data.filter((v) => !term || `${v.bookName} ${v.text}`.toLowerCase().includes(term));
  if (isPending) return <p role="status" className="text-sm text-calm-muted">…</p>;
  if (!rows.length) return <p className="rounded-2xl border border-dashed border-calm-line p-10 text-center text-sm text-calm-muted">{mode === 'saved' ? 'Aún no has guardado versículos.' : 'Aún no has resaltado versículos.'}</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map((v) => (
        <Link key={v.id} to={`/biblia?book=${v.bookId}&chapter=${v.chapter}&verse=${v.verseNum}`} className="card-soft block p-4">
          <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-sage">{v.bookName || `#${v.bookId}`} {v.chapter}:{v.verseNum}</p>
          {v.text && <p className="mt-1 line-clamp-3 font-display text-base text-calm-ink">“{v.text}”</p>}
        </Link>
      ))}
    </div>
  );
}