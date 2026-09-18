import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Home, CalendarDays, User, Sprout, Shield } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { isLeaderRole } from "@/lib/roles";
import SearchModal from "./SearchModal";
import { nativeHaptics } from "@/lib/native";
import { useLanguage } from '@/context/LanguageContext';

/* Five tabs maximum: Casas lives inside Crecer, and Conectar lives inside Vivir. */
const TABS = [
  { key: 'home', path: '/home', icon: Home },
  { key: 'grow', path: '/crecer', icon: Sprout },
  { key: 'live', path: '/calendario', icon: CalendarDays },
  { key: 'profile', path: '/perfil', icon: User },
];
const LEADER_TAB = { key: 'leaders', path: '/leaders-dashboard', icon: Shield };
const LEADER_ROUTES = ["/leaders-dashboard","/leaders-hub","/lumina","/tareas","/people-crm","/chat-pastoral","/equipo-ministerial","/panel-voluntarios","/guarderia","/service-planner","/av-team","/production-team","/floor-managers","/admin","/campus"];

const GROW_ROUTES = ["/crecer","/biblia","/planes-lectura","/devocionales","/clases-discipulado","/rutas","/retos","/mentoria","/universidad","/biblioteca","/casas-de-vida","/casa-dashboard","/primeros-pasos","/nuevos-creyentes"];
const LIVE_ROUTES = ["/mensajes","/calendario","/categorias-eventos","/gather","/checkin","/checkin-event","/registro-eventos","/blog-predicaciones","/series-predicaciones","/predicadores","/audio-sermones","/galeria","/transmision","/red-ucdh","/sermones-ucdh","/multi-site-ucdh","/sermon","/mensajes-hub","/comunidad","/nacion-kids","/next-gen","/next-level","/generacion-de-fe","/k-mens","/k-womens","/noticias","/chat","/testimonios","/muro-de-fe","/directorio","/oracion","/circulos-oracion","/ministerios-hub","/voluntarios","/donaciones","/sanctuary","/canal-oracion","/peticiones"];
const PROFILE_ROUTES = ["/perfil","/notas","/mis-descargas","/suscripciones","/mis-envios","/notificaciones","/changelog","/encuestas","/formularios"];

function getActiveTabIdx(pathname) {
  if (pathname === "/home") return 0;
  const match = list => list.some(route => pathname.startsWith(route));
  if (match(LEADER_ROUTES)) return 4;
  if (match(GROW_ROUTES)) return 1;
  if (match(LIVE_ROUTES)) return 2;
  if (match(PROFILE_ROUTES)) return 3;
  return -1;
}

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [searchOpen, setSearchOpen] = useState(false);

  const containerRef = useRef(null);
  const tabRefs = useRef([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
  const scrollPositions = useRef({});
  const prevTabIdx = useRef(-1);

  const tabs = isLeaderRole(user) ? [...TABS, LEADER_TAB] : TABS;
  const rawIdx = getActiveTabIdx(location.pathname);
  const activeIdx = rawIdx >= tabs.length ? -1 : rawIdx;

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

  // Save scroll position when leaving a tab
  useEffect(() => {
    if (prevTabIdx.current >= 0 && prevTabIdx.current !== activeIdx) {
      scrollPositions.current[prevTabIdx.current] = window.scrollY;
    }
    prevTabIdx.current = activeIdx;
  }, [activeIdx]);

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

    if (activeIdx >= 0) scrollPositions.current[activeIdx] = window.scrollY;
    navigate(tab.path);

    const saved = scrollPositions.current[targetIdx];
    if (saved > 0) {
      requestAnimationFrame(() => window.scrollTo(0, saved));
    } else {
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <>
      {/* ═══ Bottom Tab Bar — Native iOS flush to absolute edge ═══ */}
      <nav
        aria-label={t('nav.mobile')}
        className="calm-mobile-nav lg:hidden fixed bottom-0 left-0 right-0 z-[52]"
        style={{
          background: "rgba(18,16,13,0.98)",
          backdropFilter: "blur(50px) saturate(180%)",
          WebkitBackdropFilter: "blur(50px) saturate(180%)",
          borderTop: "0.5px solid rgba(255,255,255,0.08)",
        }}
      >
        <div ref={containerRef} className="relative flex items-center w-full" style={{ height: 54 }}>
          {indicator.ready && activeIdx >= 0 && (
            <div
              className="absolute pointer-events-none"
              style={{
                left: indicator.left + indicator.width / 2 - 16,
                width: 32,
                top: 0,
                height: 2,
                borderRadius: "0 0 4px 4px",
                background: "#D1AB5C",
                transition: "left 0.3s cubic-bezier(0.4, 0, 0.1, 1)",
              }}
            />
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
                  size={isActive ? 26 : 23}
                  strokeWidth={isActive ? 1.8 : 1.3}
                  className="transition-[color,transform] duration-200 motion-reduce:transition-none"
                  style={{ color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.55)" }}
                />
                <span
                  className="font-sans transition-[color,opacity] duration-200 motion-reduce:transition-none"
                  style={{
                    fontSize: 10,
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.50)",
                    letterSpacing: 0.2,
                    marginTop: 1,
                  }}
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