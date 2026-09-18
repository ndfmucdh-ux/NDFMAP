import { useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/context/LanguageContext';

/**
 * App-wide English layer.
 *
 * Pages are authored in Spanish. Rather than duplicating every string in every
 * page, this walks the rendered text nodes while English is selected, translates
 * the ones it has never seen, and swaps them in place. Every result is cached
 * (locally and server-side) so a string is only ever translated once.
 *
 * Original Spanish is remembered per node so switching back is instant.
 */

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'SELECT', 'SVG', 'CANVAS']);
const CACHE_KEY = 'ndfm_live_translations_en';
const MAX_PER_REQUEST = 50;

const loadCache = () => {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch { return {}; }
};
const saveCache = cache => {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* quota */ }
};

const isTranslatable = text => {
  const value = text.trim();
  if (value.length < 2 || value.length > 240) return false;
  if (!/[a-záéíóúñü]/i.test(value)) return false;      // numbers, symbols, icons
  if (/^[\d\s.,:/%$+-]+$/.test(value)) return false;   // pure figures
  return true;
};

const shouldSkip = node => {
  let el = node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.classList?.contains('notranslate') || el.getAttribute?.('translate') === 'no') return true;
    el = el.parentElement;
  }
  return false;
};

export default function LiveTranslator() {
  const { lang } = useLanguage();
  const originals = useRef(new WeakMap());
  const cache = useRef(loadCache());
  const pending = useRef(false);

  useEffect(() => {
    if (lang !== 'en') {
      // Restore whatever we swapped; React renders new nodes in Spanish already.
      document.querySelectorAll('[data-ndfm-translated]').forEach(el => el.removeAttribute('data-ndfm-translated'));
      return;
    }

    let active = true;

    const collect = () => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let node = walker.nextNode();
      while (node) {
        const text = node.nodeValue || '';
        if (isTranslatable(text) && !originals.current.has(node) && !shouldSkip(node)) nodes.push(node);
        node = walker.nextNode();
      }
      return nodes;
    };

    const apply = (node, source, translated) => {
      if (!translated || translated === source) return;
      const raw = node.nodeValue || '';
      const [lead] = raw.match(/^\s*/);
      const [tail] = raw.match(/\s*$/);
      node.nodeValue = `${lead}${translated}${tail}`;
      if (node.parentElement) node.parentElement.setAttribute('data-ndfm-translated', '');
    };

    const run = async () => {
      if (!active || pending.current) return;
      const nodes = collect();
      if (!nodes.length) return;

      const needed = [];
      nodes.forEach(node => {
        const source = node.nodeValue.trim();
        originals.current.set(node, source);
        const hit = cache.current[source];
        if (hit) apply(node, source, hit);
        else if (!needed.includes(source)) needed.push(source);
      });
      if (!needed.length) return;

      pending.current = true;
      try {
        const batch = needed.slice(0, MAX_PER_REQUEST);
        const res = await base44.functions.invoke('translateBatch', { texts: batch, target: 'en' });
        const out = res?.data?.translations || [];
        batch.forEach((source, i) => { if (out[i]) cache.current[source] = out[i]; });
        saveCache(cache.current);
        if (active) {
          nodes.forEach(node => {
            const source = originals.current.get(node);
            if (cache.current[source]) apply(node, source, cache.current[source]);
          });
        }
      } catch {
        /* leave Spanish in place if the translator is unavailable */
      } finally {
        pending.current = false;
        if (active && needed.length > MAX_PER_REQUEST) setTimeout(run, 200);
      }
    };

    let timer;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(run, 350);
    };

    schedule();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => {
      active = false;
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [lang]);

  return null;
}