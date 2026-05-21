import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Home, Tv, User, Search, Bell, Sprout, Heart } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import useUnreadNotifications from "@/hooks/useUnreadNotifications";
import SearchModal from "./SearchModal";
import MobileTabSheet from "./MobileTabSheet";
import { nativeHaptics } from "@/lib/native";

const TABS = [
  { label: "Inicio",    path: "/",              icon: Home },
  { label: "Crecer",    path: "/devocionales",   icon: Sprout },
  { label: "Media",     path: "/mensajes-hub",   icon: Tv },
  { label: "Conectar",  path: "/comunidad",      icon: Heart },
  { label: "Perfil",    path: "/perfil",         icon: User },
];

function getActiveTabIdx(pathname) {
  if (pathname === "/") return 0;
  const growth = ["/biblia","/planes-lectura","/devocionales","/clases-discipulado","/rutas","/retos","/mentoria","/universidad","/biblioteca"];
  if (growth.some(r => pathname.startsWith(r))) return 1;
  const media = ["/blog-predicaciones","/series-predicaciones","/predicadores","/audio-sermones","/galeria","/transmision","/red-fcd","/directorio-fcd","/sermones-fcd","/tienda-fcd","/red-ucdh","/sermones-ucdh","/multi-site-ucdh","/multi-site-fcd","/sermon","/mensajes-hub"];
  if (media.some(r => pathname.startsWith(r))) return 2;
  const community = ["/noticias","/chat","/testimonios","/muro-de-fe","/directorio","/oracion","/circulos-oracion","/ministerios-hub","/voluntarios","/casas-de-vida","/donaciones","/sanctuary","/comunidad","/canal-oracion","/peticiones","/calendario","/categorias-eventos","/gather","/checkin","/checkin-event","/registro-eventos"];
  if (community.some(r => pathname.startsWith(r))) return 3;
  const profile = ["/perfil","/notas","/mis-descargas","/suscripciones","/mis-envios","/notificaciones","/changelog","/encuestas","/formularios"];
  if (profile.some(r => pathname.startsWith(r))) return 4;
  return -1;
}

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const unreadCount = useUnreadNotifications(user);
  const [sheetType, setSheetType] = useState(null);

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

  const handleTab = (tab) => {
    nativeHaptics.impact('Light');
    // Crecer and Conectar open a bottom sheet instead of navigating
    if (tab.label === "Crecer") { setSheetType("crecer"); return; }
    if (tab.label === "Conectar") { setSheetType("conectar"); return; }
    if (location.pathname === tab.path) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Save current scroll before navigating
    if (activeIdx >= 0) scrollPositions.current[activeIdx] = window.scrollY;
    const targetIdx = TABS.indexOf(tab);
    navigate(tab.path);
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
      {/* ═══ Top action icons ═══ */}
      <div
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
      </div>

      {/* ═══ Bottom Tab Bar — Native iOS flush to absolute edge ═══ */}
      <div
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[52]"
        style={{
          background: "rgba(18,16,13,0.98)",
          backdropFilter: "blur(50px) saturate(180%)",
          WebkitBackdropFilter: "blur(50px) saturate(180%)",
          borderTop: "0.5px solid rgba(255,255,255,0.08)",
        }}
      >
        <div ref={containerRef} role="tablist" aria-label="Navegación principal" className="relative flex items-center w-full" style={{ height: 54 }}>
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
                role="tab"
                aria-selected={isActive}
                aria-label={tab.label}
                onClick={() => handleTab(tab)}
                className="relative z-10 flex-1 flex flex-col items-center justify-center gap-0.5"
                style={{
                  height: "100%",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                <Icon
                  size={isActive ? 28 : 25}
                  strokeWidth={isActive ? 1.8 : 1.3}
                  className="transition-all duration-200"
                  style={{
                    color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.55)",
                  }}
                />
                <span
                  className="font-sans transition-all duration-200"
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
      </div>

      {/* Search */}
      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}

      {/* Tab Sheets */}
      {sheetType && <MobileTabSheet type={sheetType} onClose={() => setSheetType(null)} />}
    </>
  );
}