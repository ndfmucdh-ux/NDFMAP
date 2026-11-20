import NativeSelect from '@/components/ui/NativeSelect';
import { BIBLE_BOOKS, getTranslatedBookName } from '@/lib/veritasBibleData';

const field = 'min-h-11 w-full rounded-xl border border-calm-line bg-calm-paper px-3 font-body text-sm text-calm-ink';

/** Book and chapter pickers for the study center. */
export default function StudyPassagePicker({ book, chapter, lang, onChange }) {
  const current = BIBLE_BOOKS.find((b) => b.name === book) || BIBLE_BOOKS[0];
  return (
    <div className="grid grid-cols-[2fr_1fr] gap-2">
      <NativeSelect value={book} onChange={(e) => onChange(e.target.value, 1)} aria-label={lang === 'en' ? 'Book' : 'Libro'} className={field}>
        {BIBLE_BOOKS.map((b) => <option key={b.num} value={b.name}>{getTranslatedBookName(b.name, lang)}</option>)}
      </NativeSelect>
      <NativeSelect value={String(chapter)} onChange={(e) => onChange(book, Number(e.target.value))} aria-label={lang === 'en' ? 'Chapter' : 'Capítulo'} className={field}>
        {Array.from({ length: current.chapters }, (_, i) => <option key={i} value={String(i + 1)}>{i + 1}</option>)}
      </NativeSelect>
    </div>
  );
}