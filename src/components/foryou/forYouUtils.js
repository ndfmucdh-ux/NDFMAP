import { useState, useEffect, useCallback } from 'react';
import { BIBLE_BOOKS, getTranslatedBookName } from '@/lib/veritasBibleData';
import { SEMANTIC_IMAGES } from '@/lib/forYouPhotos';

// "1 Corinthians 13:4-7" -> { book, chapter, cv }
export function parseRef(ref) {
  const i = ref.lastIndexOf(' ');
  const cv = ref.slice(i + 1);
  const name = ref.slice(0, i);
  return { book: name === 'Psalm' ? 'Psalms' : name, chapter: Number(cv.split(':')[0]), cv };
}

export const localRef = (ref, lang) => {
  const { book, cv } = parseRef(ref);
  return `${getTranslatedBookName(book, lang)} ${cv}`;
};

/** Opens the Bible reader on the passage's book and chapter. */
export const readHref = (ref) => {
  const { book, chapter, cv } = parseRef(ref);
  const id = BIBLE_BOOKS.find((b) => b.name === book)?.num || 1;
  const range = cv.includes(':') ? cv.split(':')[1].split(',')[0] : '';
  const [from, to] = range.split('-');
  const verse = from ? `&verse=${from}&to=${to || from}` : '';
  return `/biblia?book=${id}&chapter=${chapter}${verse}`;
};

export const photoUrl = (id) => SEMANTIC_IMAGES.find((i) => i.id === id)?.url;

/** Themes the reader has practiced, remembered per category on this device. */
export function useForYouProgress(category) {
  const key = `ndfm_foryou_${category}`;
  const [done, setDone] = useState([]);
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(key)) || []); } catch { setDone([]); }
  }, [key]);
  const toggle = useCallback((i) => {
    setDone((prev) => {
      const next = prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i];
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  }, [key]);
  return [done, toggle];
}