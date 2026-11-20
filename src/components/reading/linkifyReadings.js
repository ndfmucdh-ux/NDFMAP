import { BIBLE_BOOKS, toEnglishBookName } from '@/lib/veritasBibleData';

const REF = /^(.+?)\s(\d+)(?::(\d+)(?:[-–](\d+))?)?$/;

function refToLink(ref) {
  const m = ref.trim().match(REF);
  if (!m) return ref;
  const book = BIBLE_BOOKS.find((b) => b.name === toEnglishBookName(m[1].trim()));
  if (!book) return ref;
  const verse = m[3] ? `&verse=${m[3]}&to=${m[4] || m[3]}` : '';
  return `[${ref.trim()}](/biblia?book=${book.num}&chapter=${m[2]}${verse})`;
}

/** Turns the passages on each "**Lectura:**" line into links that open the Bible reader on that verse. */
export function linkifyReadings(content = '') {
  return content.replace(/^(\*\*(?:Lectura|Reading):\*\*)\s*(.+)$/gim, (_, label, list) =>
    `${label} ${list.split(/,\s*/).map(refToLink).join(', ')}`);
}