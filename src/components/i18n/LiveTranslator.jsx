import { useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/context/LanguageContext';

/**
 * App-wide English layer.
 *
 * Pages are authored in Spanish. While English is selected this walks the rendered
 * text nodes, translates the ones it has not seen, and swaps them in place. Every
 * result is cached (locally and server-side) so a string is only translated once.
 * Each swapped node remembers its Spanish source, so switching back restores it.
 */

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'SELECT', 'SVG', 'CANVAS']);
const CACHE_KEY = 'ndfm_live_translations_en';
const MAX_PER_REQUEST = 30;
const MAX_LENGTH = 2000;

const loadCache = () => {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch { return {}; }
};
const saveCache = cache => {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* quota */ }
};

const isTranslatable = text => {
  const value = text.trim();
  if (value.length < 2 || value.length > MAX_LENGTH) return false;
  if (!/[a-záéíóúñü]/i.test(value)) return false;
  if (/^[\d\s.,:/%$+-]+$/.test(value)) return false;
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
  // node -> { source, shown }: what the node said in Spanish and what we put there.
  const tracked = useRef(new Map());
  const cache = useRef(loadCache());
  const pending = useRef(false);
  const failed = useRef(new Set());

  useEffect(() => {
    if (lang !== 'en') {
      tracked.current.forEach(({ source, shown }, node) => {
        if (node.isConnected && shown && node.nodeValue?.trim() === shown) {
          node.nodeValue = node.nodeValue.replace(shown, source);
        }
      });
      tracked.current.clear();
      return undefined;
    }

    let active = true;

    const collect = () => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let node = walker.nextNode();
      while (node) {
        const text = (node.nodeValue || '').trim();
        const known = tracked.current.get(node);
        // New node, or React replaced the text we translated with fresh Spanish.
        const waiting = known && !known.shown && !cache.current[known.source] && !failed.current.has(known.source);
        const fresh = !known || waiting || (text !== known.shown && text !== known.source);
        if (fresh && isTranslatable(text) && !shouldSkip(node)) nodes.push(node);
        node = walker.nextNode();
      }
      return nodes;
    };

    const apply = node => {
      const entry = tracked.current.get(node);
      const translated = entry && cache.current[entry.source];
      if (!translated || translated === entry.source || !node.isConnected) return;
      if (node.nodeValue.trim() !== entry.source) return;
      node.nodeValue = node.nodeValue.replace(entry.source, translated);
      entry.shown = translated;
    };

    const run = async () => {
      if (!active || pending.current) return;
      for (const [node] of tracked.current) if (!node.isConnected) tracked.current.delete(node);
      const nodes = collect();
      if (!nodes.length) return;

      const needed = [];
      nodes.forEach(node => {
        const source = node.nodeValue.trim();
        tracked.current.set(node, { source, shown: null });
        if (cache.current[source]) apply(node);
        else if (!needed.includes(source)) needed.push(source);
      });
      if (!needed.length) return;

      pending.current = true;
      const batch = needed.slice(0, MAX_PER_REQUEST);
      try {
        const res = await base44.functions.invoke('translateBatch', { texts: batch, target: 'en' });
        const out = res?.data?.translations || [];
        batch.forEach((source, i) => { if (out[i]) cache.current[source] = out[i]; else failed.current.add(source); });
        saveCache(cache.current);
        if (active) nodes.forEach(apply);
      } catch {
        // Leave Spanish in place if the translator is unavailable; don't retry these.
        batch.forEach(source => failed.current.add(source));
      } finally {
        pending.current = false;
        if (active && needed.length > batch.length) setTimeout(run, 200);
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