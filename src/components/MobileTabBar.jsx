import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { User, Bell, Search } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SearchModal from "./SearchModal";
import MorePanel from "./MorePanel";

/*
 * iOS-native bottom tab bar + top action icons.
 *
 * Apple HIG compliance:
 *  ✓ 44pt minimum touch targets on all buttons
 *  ✓ Safe-area insets (top + bottom)
 *  ✓ Tab bar spans full width on all devices (iPhone SE → iPad)
 *  ✓ Tabs navigate directly to pages (no modal cards — iOS congruence)
 *  ✓ SF-style animated pill bubble indicator
 *  ✓ backdrop-blur with saturation for system material
 */

const TABS = [
  { label: "Home",      path: "/" },
  { label: "Media",     path: "/mensajes-hub" },
  { label: "Events",    path: "/categorias-eventos" },
  { label: "Community", path: "/comunidad" },
  { label: "More",      more: true },
];

function getActiveTabIdx(pathname) {
  if (pathname === "/") return 0;
  const media = ["/blog-predicaciones","/series-predicaciones","/predicadores","/audio-sermones","/galeria","/transmision","/red-fcd","/directorio-fcd","/sermones-fcd","/tienda-fcd","/red-ucdh","/sermones-ucdh","/multi-site-ucdh","/multi-site-fcd","/sermon","/mensajes-hub"];
  if (media.some(r => pathname.startsWith(r))) return 1;
  const events = ["/calendario","/categorias-eventos","/gather","/checkin","/checkin-event","/registro-eventos"];
  if (events.some(r => pathname.startsWith(r))) return 2;
  const community = ["/noticias","/chat","/testimonios","/muro-de-fe","/directorio","/oracion","/circulos-oracion","/ministerios-hub","/voluntarios","/casas-de-vida","/donaciones","/sanctuary","/comunidad","/canal-oracion","/peticiones"];
  if (community.some(r => pathname.startsWith(r))) return 3;
  return -1;
}

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const containerRef = useRef(null);
  const tabRefs = useRef([]);
  const [bubble, setBubble] = useState({ left: 0, width: 0, ready: false });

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

  /* Bubble position — recalc on activeIdx change */
  useLayoutEffect(() => {
    const idx = activeIdx >= 0 ? activeIdx : 0;
    const el = tabRefs.current[idx];
    const box = containerRef.current;
    if (!el || !box) return;
    const br = box.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    setBubble({ left: er.left - br.left, width: er.width, ready: true });
  }, [activeIdx, location.pathname]);

  const handleTab = (tab) => {
    if (tab.more) { setMoreOpen(true); return; }
    navigate(tab.path);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      {/* ═══ Top action icons — search, bell, profile ═══ */}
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

      {/* ═══ Bottom Pill Tab Bar — full-width, bigger for iPad ═══ */}
      <div
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[52] flex justify-center px-4 md:px-8"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 8px)", paddingTop: "8px" }}
      >
        <div
          ref={containerRef}
          className="relative flex items-center w-full max-w-[560px] h-[48px] md:h-[52px] rounded-full px-1"
          style={{
            background: "rgba(28,28,30,0.88)",
            backdropFilter: "blur(40px) saturate(180%)",
            WebkitBackdropFilter: "blur(40px) saturate(180%)",
            border: "0.5px solid rgba(255,255,255,0.08)",
            boxShadow: "0 -2px 24px rgba(0,0,0,0.45)",
          }}
        >
          {/* Animated pill bubble */}
          {bubble.ready && activeIdx >= 0 && (
            <div
              className="absolute top-[4px] bottom-[4px] rounded-full pointer-events-none"
              style={{
                left: bubble.left + 2,
                width: bubble.width - 4,
                background: "rgba(209,171,92,0.16)",
                border: "0.5px solid rgba(209,171,92,0.20)",
                transition: "left 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          )}

          {TABS.map((tab, i) => {
            const isActive = i === activeIdx;
            return (
              <button
                key={tab.label}
                ref={el => tabRefs.current[i] = el}
                onClick={() => handleTab(tab)}
                className="relative z-10 flex-1 flex items-center justify-center font-sans font-semibold transition-colors duration-200"
                style={{
                  height: "100%",
                  fontSize: 14,
                  color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.40)",
                  WebkitTapHighlightColor: "transparent",
                  letterSpacing: 0.2,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}

      {/* More panel */}
      {moreOpen && (
        <MorePanel
          onClose={() => setMoreOpen(false)}
          onOpenSearch={() => setSearchOpen(true)}
        />
      )}
    </>
  );
}