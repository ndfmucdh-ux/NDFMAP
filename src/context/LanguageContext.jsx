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
 * The original Spanish is stored on each node (data-i18n-orig) so switching
 * back to Spanish restores instantly without any network call.
 */

const LanguageContext = createContext({ lang: "es", setLang: () => {} });
export const useLanguage = () => useContext(LanguageContext);

const STORAGE_KEY = "ndfm_lang";
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "CANVAS"]);

// In-memory cache: `${lang}::${text}` -> translated
const memCache = new Map();

function getOrig(node) {
  return node.__i18nOrig != null ? node.__i18nOrig : node.nodeValue;
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem(STORAGE_KEY) || "es");
  const [translating, setTranslating] = useState(false);
  const observerRef = useRef(null);
  const debounceRef = useRef(null);
  const runningRef = useRef(false);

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

  const restoreSpanish = useCallback(() => {
    const nodes = collectNodes();
    for (const node of nodes) {
      if (node.__i18nOrig != null) node.nodeValue = node.__i18nOrig;
    }
  }, [collectNodes]);

  const translateDom = useCallback(async (target) => {
    if (runningRef.current) return;
    runningRef.current = true;
    try {
      const nodes = collectNodes();
      const pending = [];
      const pendingNodes = [];

      for (const node of nodes) {
        const orig = getOrig(node);
        if (node.__i18nOrig == null) node.__i18nOrig = node.nodeValue;
        const key = `${target}::${orig.trim()}`;
        if (memCache.has(key)) {
          node.nodeValue = node.nodeValue.replace(orig.trim(), memCache.get(key));
          if (memCache.get(key)) node.nodeValue = preserveSpacing(orig, memCache.get(key));
        } else {
          pending.push(orig.trim());
          pendingNodes.push({ node, orig });
        }
      }

      if (pending.length === 0) return;

      // Apply cached ones immediately (already done above). Now fetch missing.
      const uniqueTexts = [...new Set(pending)];
      const res = await base44.functions.invoke("translateBatch", {
        texts: uniqueTexts,
        target,
      });
      const translations = res?.data?.translations || [];
      const map = {};
      uniqueTexts.forEach((t, i) => {
        map[t] = translations[i] || t;
        memCache.set(`${target}::${t}`, map[t]);
      });

      // Re-check lang hasn't changed mid-flight
      if ((localStorage.getItem(STORAGE_KEY) || "es") !== target) return;

      for (const { node, orig } of pendingNodes) {
        const translated = map[orig.trim()];
        if (translated) node.nodeValue = preserveSpacing(orig, translated);
      }
    } catch (e) {
      console.error("translateDom error", e);
    } finally {
      runningRef.current = false;
    }
  }, [collectNodes]);

  // Keep leading/trailing whitespace of the original text node
  function preserveSpacing(orig, translated) {
    const lead = orig.match(/^\s*/)[0];
    const trail = orig.match(/\s*$/)[0];
    return lead + translated + trail;
  }

  const scheduleTranslate = useCallback((target) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      translateDom(target);
    }, 350);
  }, [translateDom]);

  // React to language change
  useEffect(() => {
    // Disconnect previous observer
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    if (lang === "es") {
      restoreSpanish();
      setTranslating(false);
      return;
    }

    setTranslating(true);
    translateDom(lang).finally(() => setTranslating(false));

    // Observe DOM mutations to translate newly added content
    const observer = new MutationObserver(() => {
      scheduleTranslate(lang);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: false });
    observerRef.current = observer;

    return () => {
      observer.disconnect();
      clearTimeout(debounceRef.current);
    };
  }, [lang, translateDom, restoreSpanish, scheduleTranslate]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, translating }}>
      {children}
    </LanguageContext.Provider>
  );
}