import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Home, Tv, Users, User, Bell, Search } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SearchModal from "./SearchModal";
import { nativeHaptics } from "@/lib/native";

const TABS = [
  { label: "Inicio",    path: "/",            icon: Home },
  { label: "Media",     path: "/mensajes-hub", icon: Tv },
  { label: "Comunidad", path: "/comunidad",    icon: Users },
  { label: "Perfil",    path: "/perfil",       icon: User },
];

function getActiveTabIdx(pathname) {
  if (pathname === "/") return 0;
  const media = ["/blog-predicaciones","/series-predicaciones","/predicadores","/audio-sermones","/galeria","/transmision","/red-fcd","/directorio-fcd","/sermones-fcd","/tienda-fcd","/red-ucdh","/sermones-ucdh","/multi-site-ucdh","/multi-site-fcd","/sermon","/mensajes-hub"];
  if (media.some(r => pathname.startsWith(r))) return 1;
  const community = ["/noticias","/chat","/testimonios","/muro-de-fe","/directorio","/oracion","/circulos-oracion","/ministerios-hub","/voluntarios","/casas-de-vida","/donaciones","/sanctuary","/comunidad","/canal-oracion","/peticiones","/calendario","/categorias-eventos","/gather","/checkin","/checkin-event","/registro-eventos"];
  if (community.some(r => pathname.startsWith(r))) return 2;
  const profile = ["/perfil","/notas","/mis-descargas","/suscripciones","/mis-envios","/notificaciones"];
  if (profile.some(r => pathname.startsWith(r))) return 3;
  return -1;
}

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const containerRef = useRef(null);
  const tabRefs = useRef([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const activeIdx = getActiveTabIdx(location.pathname);

  /* Notification count */
  useEffect(() => {
    if (!user) return;
    const fn = () => {
      base44.entities.Notificacion.list("-date", 30).then(res => {
        const my = res.filter(n => !n.user_email || n.user_email === user.email);
        setUnreadCount(my.filter(n => !n.read).length);
      }).catch(() => {});
    };
    fn();
    const id = setInterval(fn, 120000);
    return () => clearInterval(id);
  }, [user]);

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

  const handleTab = (tab) => {
    nativeHaptics.impact('Light');
    // If already on this tab's root path, just scroll to top
    if (location.pathname === tab.path) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate(tab.path);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      {/* ═══ Top action icons ═══ */}
      <div
        className="lg:hidden fixed top-0 right-0 z-[52] flex items-center gap-2 pr-3"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 8px)" }}
      >
        <button
          onClick={() => setSearchOpen(true)}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 active:text-ndfm-gold active:scale-90 transition-all"
          style={{ background: "rgba(28,28,30,0.75)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "0.5px solid rgba(255,255,255,0.06)" }}
        >
          <Search size={18} />
        </button>
        <button
          onClick={() => { navigate("/notificaciones"); window.scrollTo(0, 0); }}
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
          className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden border border-ndfm-gold/40"
          style={{ background: "rgba(209,171,92,0.15)" }}
        >
          {user?.avatar_url ? (
            <img src={user.avatar_url} className="w-full h-full object-cover" alt="" />
          ) : (
            <User size={18} className="text-ndfm-gold" />
          )}
        </button>
      </div>

      {/* ═══ Bottom Tab Bar — Premium, bigger, with icons ═══ */}
      <div
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[52] flex justify-center px-3"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 6px)", paddingTop: "6px" }}
      >
        <div
          ref={containerRef}
          className="relative flex items-center w-full max-w-[480px] rounded-[22px] px-1.5"
          style={{
            height: 64,
            background: "linear-gradient(180deg, rgba(32,30,26,0.95) 0%, rgba(22,20,17,0.98) 100%)",
            backdropFilter: "blur(48px) saturate(200%)",
            WebkitBackdropFilter: "blur(48px) saturate(200%)",
            border: "0.5px solid rgba(209,171,92,0.12)",
            boxShadow: "0 -4px 40px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(209,171,92,0.08), inset 0 1px 0 rgba(255,255,255,0.03)",
          }}
        >
          {/* Animated glow indicator */}
          {indicator.ready && activeIdx >= 0 && (
            <>
              {/* Background pill */}
              <div
                className="absolute rounded-2xl pointer-events-none"
                style={{
                  left: indicator.left + 4,
                  width: indicator.width - 8,
                  top: 6,
                  bottom: 6,
                  background: "rgba(209,171,92,0.10)",
                  border: "0.5px solid rgba(209,171,92,0.15)",
                  transition: "left 0.35s cubic-bezier(0.4, 0, 0.1, 1), width 0.35s cubic-bezier(0.4, 0, 0.1, 1)",
                }}
              />
              {/* Glow dot at top center of active tab */}
              <div
                className="absolute pointer-events-none"
                style={{
                  left: indicator.left + indicator.width / 2 - 10,
                  width: 20,
                  top: 2,
                  height: 3,
                  borderRadius: 4,
                  background: "rgba(209,171,92,0.6)",
                  boxShadow: "0 0 12px 4px rgba(209,171,92,0.25)",
                  transition: "left 0.35s cubic-bezier(0.4, 0, 0.1, 1)",
                }}
              />
            </>
          )}

          {TABS.map((tab, i) => {
            const isActive = i === activeIdx;
            const Icon = tab.icon;
            return (
              <button
                key={tab.label}
                ref={el => tabRefs.current[i] = el}
                onClick={() => handleTab(tab)}
                className="relative z-10 flex-1 flex flex-col items-center justify-center gap-1 transition-all duration-200"
                style={{
                  height: "100%",
                  WebkitTapHighlightColor: "transparent",
                  transform: isActive ? "scale(1)" : "scale(1)",
                }}
              >
                <Icon
                  size={isActive ? 22 : 20}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className="transition-all duration-300"
                  style={{
                    color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.30)",
                    filter: isActive ? "drop-shadow(0 0 6px rgba(209,171,92,0.4))" : "none",
                  }}
                />
                <span
                  className="font-sans font-bold transition-all duration-300"
                  style={{
                    fontSize: isActive ? 10 : 9,
                    color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.25)",
                    letterSpacing: isActive ? 0.5 : 0.2,
                    opacity: isActive ? 1 : 0.8,
                  }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}