import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { MAIN_SECTIONS, MOBILE_SECTIONS, activeSectionIndex } from "@/data/mainSections";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import SearchModal from "./SearchModal";
import { nativeHaptics } from "@/lib/native";
import { useLanguage } from '@/context/LanguageContext';

/* Seven main sections; leadership and admin tools live inside "Más". */

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [searchOpen, setSearchOpen] = useState(false);

  const containerRef = useRef(null);
  const tabRefs = useRef([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
  const lastLocations = useRef({});

  const tabs = MOBILE_SECTIONS;
  const section = MAIN_SECTIONS[activeSectionIndex(location.pathname)];
  const activeKey = section ? (tabs.some(t => t.key === section.key) ? section.key : 'more') : null;
  const activeIdx = activeKey ? tabs.findIndex(t => t.key === activeKey) : -1;

  /* Indicator position */
  useLayoutEffect(() => {
    const idx = activeIdx >= 0 ? activeIdx : 0;
    const el = tabRefs.current[idx];
    const box = containerRef.current;
    if (!el || !box) return;
    const br = box.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    setIndicator({ left: er.left - br.left, width: er.width, ready: true });
  }, [activeIdx, location.pathname]);

  // Restore the actual workspace and area, not an unrelated tab's scroll offset.
  useEffect(() => {
    if (activeIdx >= 0) lastLocations.current[activeIdx] = location.pathname + location.search;
  }, [activeIdx, location.pathname, location.search]);

  const handleTab = (tab) => {
    nativeHaptics.impact('Light');
    const targetIdx = tabs.indexOf(tab);
    const isActiveTab = targetIdx === activeIdx;

    if (isActiveTab) {
      if (location.pathname === tab.path) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate(tab.path);
      }
      return;
    }

    navigate(lastLocations.current[targetIdx] || tab.path);
  };

  return (
    <>
      {/* ═══ Bottom Tab Bar — Native iOS flush to absolute edge ═══ */}
      <nav
        aria-label={t('nav.mobile')}
        className="calm-mobile-nav lg:hidden fixed bottom-0 left-0 right-0 z-[52]"
      >
        <div ref={containerRef} className="relative flex items-center w-full" style={{ height: 54 }}>
          {indicator.ready && activeIdx >= 0 && (
            <>
              <div
                className="calm-tab-glow absolute pointer-events-none"
                style={{
                  left: indicator.left,
                  width: indicator.width,
                  top: 0,
                  height: "100%",
                  transition: "left 0.3s cubic-bezier(0.4, 0, 0.1, 1)",
                }}
              />
              <div
                className="calm-tab-indicator absolute pointer-events-none"
                style={{
                  left: indicator.left + indicator.width / 2 - 14,
                  width: 28,
                  top: 0,
                  height: 2,
                  transition: "left 0.3s cubic-bezier(0.4, 0, 0.1, 1)",
                }}
              />
            </>
          )}

          {tabs.map((tab, i) => {
            const isActive = i === activeIdx;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                ref={el => tabRefs.current[i] = el}
                aria-current={isActive ? "page" : undefined}
                aria-label={t(`nav.groups.${tab.key}`)}
                onClick={() => handleTab(tab)}
                className="relative z-10 flex-1 flex flex-col items-center justify-center gap-0.5 transition-[color,opacity,transform] duration-200 motion-reduce:transition-none"
                style={{ height: "100%", WebkitTapHighlightColor: "transparent" }}
              >
                <Icon
                  size={isActive ? 23 : 21}
                  strokeWidth={isActive ? 1.9 : 1.4}
                  className="transition-[color,transform] duration-200 motion-reduce:transition-none"
                />
                <span
                  className="font-sans transition-[color,opacity] duration-200 motion-reduce:transition-none"
                  style={{ fontWeight: isActive ? 600 : 500, marginTop: 1 }}
                >
                  {t(`nav.groups.${tab.key}`)}
                </span>
              </button>
            );
          })}
        </div>
        <div style={{ height: "env(safe-area-inset-bottom)" }} />
      </nav>

      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}