import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Home, CalendarDays, User, Search, Bell, Sprout, Heart, UsersRound } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import useUnreadNotifications from "@/hooks/useUnreadNotifications";
import SearchModal from "./SearchModal";
import { nativeHaptics } from "@/lib/native";
import { isCalmRoute } from '@/components/remodel/spaceRoutes';

const TABS = [
  { label: "Inicio",      path: "/",              icon: Home },
  { label: "Crecer",      path: "/crecer",         icon: Sprout },
  { label: "Vivir",       path: "/calendario",     icon: CalendarDays },
  { label: "Casas",       path: "/casas-de-vida",  icon: UsersRound },
  { label: "Conectar",    path: "/comunidad",      icon: Heart },
  { label: "Perfil",      path: "/perfil",         icon: User },
];

function getActiveTabIdx(pathname) {
  if (pathname === "/") return 0;
  const growth = ["/crecer","/biblia","/planes-lectura","/devocionales","/clases-discipulado","/rutas","/retos","/mentoria","/universidad","/biblioteca"];
  if (growth.some(r => pathname.startsWith(r))) return 1;
  // VIVIR pillar — events + media content (matches home "Vivir" tile + breadcrumbs)
  const vivir = ["/mensajes","/calendario","/categorias-eventos","/gather","/checkin","/checkin-event","/registro-eventos","/blog-predicaciones","/series-predicaciones","/predicadores","/audio-sermones","/galeria","/transmision","/red-fcd","/directorio-fcd","/sermones-fcd","/tienda-fcd","/red-ucdh","/sermones-ucdh","/multi-site-ucdh","/multi-site-fcd","/sermon","/mensajes-hub"];
  if (vivir.some(r => pathname.startsWith(r))) return 2;
  const casas = ["/casas-de-vida","/casa-dashboard"];
  if (casas.some(r => pathname.startsWith(r))) return 3;
  const community = ["/primeros-pasos","/nacion-kids","/next-gen","/next-level","/generacion-de-fe","/k-mens","/k-womens","/noticias","/chat","/testimonios","/muro-de-fe","/directorio","/oracion","/circulos-oracion","/ministerios-hub","/voluntarios","/donaciones","/sanctuary","/comunidad","/canal-oracion","/peticiones"];
  if (community.some(r => pathname.startsWith(r))) return 4;
  const profile = ["/perfil","/notas","/mis-descargas","/suscripciones","/mis-envios","/notificaciones","/changelog","/encuestas","/formularios"];
  if (profile.some(r => pathname.startsWith(r))) return 5;
  return -1;
}

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const unreadCount = useUnreadNotifications(user);

  const containerRef = useRef(null);
  const tabRefs = useRef([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
  const scrollPositions = useRef({});
  const prevTabIdx = useRef(-1);

  const activeIdx = getActiveTabIdx(location.pathname);

  // Notification count provided by shared useUnreadNotifications hook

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

  // Multi-stack navigation: each tab remembers its last sub-page (like native iOS).
  // Tapping a tab returns to where you left off in that tab.
  // Double-tap the active tab to pop to that tab's root.
  const TAB_STACK_KEY = "__tab_stack_remodel_v2";
  const getTabStack = () => {
    try { return JSON.parse(sessionStorage.getItem(TAB_STACK_KEY) || "{}"); }
    catch { return {}; }
  };
  const saveTabStack = (stack) => {
    try { sessionStorage.setItem(TAB_STACK_KEY, JSON.stringify(stack)); } catch {}
  };

  // Remember the current path under its tab whenever we visit a sub-page
  useEffect(() => {
    if (activeIdx < 0) return;
    const stack = getTabStack();
    stack[activeIdx] = location.pathname;
    saveTabStack(stack);
  }, [location.pathname, activeIdx]);

  const handleTab = (tab) => {
    nativeHaptics.impact('Light');
    const targetIdx = TABS.indexOf(tab);
    const isActiveTab = targetIdx === activeIdx;

    if (isActiveTab) {
      // Re-tapping active tab: if on the tab's root, scroll to top.
      // If on a sub-page, pop back to the tab root.
      if (location.pathname === tab.path) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const stack = getTabStack();
        delete stack[targetIdx];
        saveTabStack(stack);
        navigate(tab.path, { replace: true });
      }
      return;
    }

    // Save current scroll before navigating
    if (activeIdx >= 0) scrollPositions.current[activeIdx] = window.scrollY;

    // Restore this tab's last sub-page without replacing history so iOS swipe-back
    // can return to the page the member just left.
    const stack = getTabStack();
    const lastPath = stack[targetIdx] && stack[targetIdx] !== tab.path ? stack[targetIdx] : tab.path;
    navigate(lastPath);

    // Restore scroll for target tab (next frame so DOM has rendered)
    const saved = scrollPositions.current[targetIdx];
    if (saved > 0) {
      requestAnimationFrame(() => window.scrollTo(0, saved));
    } else {
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <>
      {/* Home has a single integrated header; other screens keep their controls. */}
      {!isCalmRoute(location.pathname) && <div
        className="lg:hidden fixed top-0 right-0 z-[52] flex items-center gap-2 pr-3"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}
      >
        <button
          onClick={() => setSearchOpen(true)}
          aria-label="Buscar"
          className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 active:text-ndfm-gold active:scale-90 transition-all"
          style={{ background: "rgba(28,28,30,0.75)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "0.5px solid rgba(255,255,255,0.06)" }}
        >
          <Search size={18} />
        </button>
        <button
          onClick={() => { navigate("/notificaciones"); window.scrollTo(0, 0); }}
          aria-label={`Notificaciones${unreadCount > 0 ? ` (${unreadCount} sin leer)` : ''}`}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 active:text-ndfm-gold active:scale-90 transition-all relative"
          style={{ background: "rgba(28,28,30,0.75)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "0.5px solid rgba(255,255,255,0.06)" }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] bg-red-500 rounded-full flex items-center justify-center px-0.5">
              <span className="text-[8px] font-bold text-white leading-none">{unreadCount > 9 ? "9+" : unreadCount}</span>
            </span>
          )}
        </button>
        <button
          onClick={() => { navigate("/perfil"); window.scrollTo(0, 0); }}
          aria-label="Mi perfil"
          className="w-9 h-9 rounded-full flex items-center justify-center overflow-hidden border border-ndfm-gold/40 shrink-0"
          style={{ background: "rgba(209,171,92,0.15)" }}
        >
          {user?.avatar_url ? (
            <img src={user.avatar_url} className="w-full h-full object-cover" alt="" />
          ) : (
            <User size={18} className="text-ndfm-gold" />
          )}
        </button>
      </div>}

      {/* ═══ Bottom Tab Bar — Native iOS flush to absolute edge ═══ */}
      <nav
        aria-label="Navegación principal móvil"
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-[52] ${isCalmRoute(location.pathname) ? 'calm-mobile-nav' : ''}`}
        style={{
          background: "rgba(18,16,13,0.98)",
          backdropFilter: "blur(50px) saturate(180%)",
          WebkitBackdropFilter: "blur(50px) saturate(180%)",
          borderTop: "0.5px solid rgba(255,255,255,0.08)",
        }}
      >
        <div ref={containerRef} className="relative flex items-center w-full" style={{ height: 54 }}>
          {/* Active indicator line */}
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

          {TABS.map((tab, i) => {
            const isActive = i === activeIdx;
            const Icon = tab.icon;
            return (
              <button
                key={tab.label}
                ref={el => tabRefs.current[i] = el}
                aria-current={isActive ? "page" : undefined}
                aria-label={tab.label}
                onClick={() => handleTab(tab)}
                className="relative z-10 flex-1 flex flex-col items-center justify-center gap-0.5 transition-[color,opacity,transform] duration-200 motion-reduce:transition-none"
                style={{
                  height: "100%",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                <Icon
                  size={isActive ? 26 : 23}
                  strokeWidth={isActive ? 1.8 : 1.3}
                  className="transition-[color,transform] duration-200 motion-reduce:transition-none"
                  style={{
                    color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.55)",
                  }}
                />
                <span
                  className="font-sans transition-[color,opacity] duration-200 motion-reduce:transition-none"
                  style={{
                    fontSize: 9,
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.50)",
                    letterSpacing: 0.2,
                    marginTop: 1,
                  }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
        {/* Safe area fill — same background extends below the tabs */}
        <div style={{ height: "env(safe-area-inset-bottom)" }} />
      </nav>

      {/* Search */}
      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}

    </>
  );
}