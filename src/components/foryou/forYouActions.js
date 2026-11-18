import { base44 } from '@/api/base44Client';
import { BIBLE_BOOKS } from '@/lib/veritasBibleData';
import { parseRef } from '@/components/foryou/forYouUtils';

/** Saves the key verse as a Bible note. Returns false when nobody is signed in. */
export async function saveKeyVerseNote(ref, text, shownRef) {
  const me = await base44.auth.me().catch(() => null);
  if (!me) return false;
  const { book, chapter, cv } = parseRef(ref);
  await base44.entities.NotaBiblica.create({
    user_email: me.email,
    book_id: BIBLE_BOOKS.find((b) => b.name === book)?.num || 1,
    chapter,
    verse: cv.includes(':') ? cv.split(':')[1].split('-')[0] : '',
    text: `“${text}” — ${shownRef}`,
    date: new Date().toISOString(),
  });
  return true;
}

/** Adds a prayer request about a theme to the prayer journal. Returns false when nobody is signed in. */
export async function savePrayerAbout(title, ref, shownRef, prayer) {
  const me = await base44.auth.me().catch(() => null);
  if (!me) return false;
  await base44.entities.DiarioOracion.create({
    user_email: me.email,
    type: 'peticion',
    title,
    text: `${prayer} (${shownRef})`,
    verse_ref: shownRef,
    date: new Date().toISOString().slice(0, 10),
  });
  return true;
}