import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";

/**
 * App-wide auto-translation.
 *
 * Spanish is the source language (the app is authored in Spanish). When the
 * user selects English or Portuguese, this provider walks the rendered DOM,
 * collects visible Spanish text nodes, sends them to the `translateBatch`
 * backend function (AI + server cache), and swaps the text in place.
 *
 * It re-runs automatically when the DOM changes (route navigation, lazy
 * content, modals) using a debounced MutationObserver — so the whole app is
 * translated everywhere with zero per-page changes.
 *
 * The original Spanish is stored on each node (node.__i18nOrig) so switching
 * back to Spanish — or between English/Portuguese — always re-translates from
 * the original source instead of an already-translated string.
 */

const LanguageContext = createContext({ lang: "es", setLang: () => {}, translating: false });
export const useLanguage = () => useContext(LanguageContext);

const STORAGE_KEY = "ndfm_lang";
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "CANVAS"]);

// In-memory cache: `${lang}::${origText}` -> translated
const memCache = new Map();

function getOrig(node) {
  return node.__i18nOrig != null ? node.__i18nOrig : node.nodeValue;
}

// Keep leading/trailing whitespace of the original text node
function preserveSpacing(orig, translated) {
  const lead = orig.match(/^\s*/)[0];
  const trail = orig.match(/\s*$/)[0];
  return lead + translated + trail;
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem(STORAGE_KEY) || "es");
  const [translating, setTranslating] = useState(false);

  const observerRef = useRef(null);
  const debounceRef = useRef(null);
  const runningRef = useRef(false);
  const rerunRef = useRef(false); // a mutation happened while translating -> run again after
  const langRef = useRef(lang);
  langRef.current = lang;

  const setLang = useCallback((next) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  // Collect candidate text nodes that need translating
  const collectNodes = useCallback(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (parent.closest("[data-no-translate]")) return NodeFilter.FILTER_REJECT;
        const text = getOrig(node);
        if (!text || !text.trim()) return NodeFilter.FILTER_REJECT;
        // Skip pure numbers / symbols / very short tokens
        if (!/[a-záéíóúñA-ZÁÉÍÓÚÑ]{2,}/.test(text)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    return nodes;
  }, []);

  // Pause the observer while we mutate the DOM ourselves, then re-attach.
  // This prevents the observer from reacting to our own text swaps (which
  // previously caused an endless re-translation loop = slowness).
  const withObserverPaused = useCallback((fn) => {
    const obs = observerRef.current;
    if (obs) obs.disconnect();
    try {
      fn();
    } finally {
      if (obs && langRef.current !== "es") {
        obs.observe(document.body, { childList: true, subtree: true, characterData: false });
      }
    }
  }, []);

  const restoreSpanish = useCallback(() => {
    const nodes = collectNodes();
    for (const node of nodes) {
      if (node.__i18nOrig != null) node.nodeValue = node.__i18nOrig;
    }
  }, [collectNodes]);

  const translateDom = useCallback(async (target) => {
    // If a run is already in progress, mark that another run is needed and bail.
    // We do NOT drop the request — it runs as soon as the current one finishes.
    if (runningRef.current) {
      rerunRef.current = true;
      return;
    }
    runningRef.current = true;
    setTranslating(true);

    try {
      do {
        rerunRef.current = false;

        const nodes = collectNodes();
        const pendingNodes = [];
        const needFetch = [];

        // First pass: stamp originals, apply anything we already have cached.
        withObserverPaused(() => {
          for (const node of nodes) {
            if (node.__i18nOrig == null) node.__i18nOrig = node.nodeValue;
            const orig = node.__i18nOrig;
            const trimmed = orig.trim();
            const key = `${target}::${trimmed}`;
            if (memCache.has(key)) {
              const t = memCache.get(key);
              if (t) node.nodeValue = preserveSpacing(orig, t);
            } else {
              needFetch.push(trimmed);
              pendingNodes.push({ node, orig, trimmed });
            }
          }
        });

        if (needFetch.length > 0) {
          const uniqueTexts = [...new Set(needFetch)];
          const res = await base44.functions.invoke("translateBatch", {
            texts: uniqueTexts,
            target,
          });
          const translations = res?.data?.translations || [];
          uniqueTexts.forEach((t, i) => {
            memCache.set(`${target}::${t}`, translations[i] || t);
          });

          // Bail if user switched language mid-flight.
          if ((localStorage.getItem(STORAGE_KEY) || "es") !== target) break;

          withObserverPaused(() => {
            for (const { node, orig, trimmed } of pendingNodes) {
              const translated = memCache.get(`${target}::${trimmed}`);
              if (translated) node.nodeValue = preserveSpacing(orig, translated);
            }
          });
        }

        // If the target changed while we worked, stop looping.
        if ((localStorage.getItem(STORAGE_KEY) || "es") !== target) break;
      } while (rerunRef.current);
    } catch (e) {
      console.error("translateDom error", e);
    } finally {
      runningRef.current = false;
      setTranslating(false);
    }
  }, [collectNodes, withObserverPaused]);

  const scheduleTranslate = useCallback((target) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      translateDom(target);
    }, 300);
  }, [translateDom]);

  // React to language change
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    if (lang === "es") {
      withObserverPaused(() => restoreSpanish());
      setTranslating(false);
      return;
    }

    // Create the observer first so withObserverPaused can manage it.
    const observer = new MutationObserver(() => scheduleTranslate(lang));
    observerRef.current = observer;

    translateDom(lang).then(() => {
      if (langRef.current === lang) {
        observer.observe(document.body, { childList: true, subtree: true, characterData: false });
      }
    });

    return () => {
      observer.disconnect();
      clearTimeout(debounceRef.current);
    };
  }, [lang, translateDom, restoreSpanish, scheduleTranslate, withObserverPaused]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, translating }}>
      {children}
    </LanguageContext.Provider>
  );
}