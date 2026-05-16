import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { User, Bell, Search, Globe } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SearchModal from "./SearchModal";
import NavModal from "./NavModal";
import MorePanel from "./MorePanel";

/* ── Tab data — matches screenshot: Home · Media · Events · Community · More ── */
const TABS = [
  { label: "Home", path: "/" },
  {
    label: "Media", modal: true,
    items: [
      { label: "Predicaciones Recientes", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Predicadores", href: "/predicadores" },
      { label: "Audio & Podcasts", href: "/audio-sermones" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
      { type: "pill", label: "Red Ap. FCD", href: "/red-fcd", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png", sub: [
        { label: "Hub Red FCD", href: "/red-fcd" },
        { label: "Directorio FCD", href: "/directorio-fcd" },
        { label: "Mensajes FCD", href: "/sermones-fcd" },
        { label: "Tienda FCD", href: "/tienda-fcd" },
      ]},
      { type: "pill", label: "Red Ap. UCDH", href: "/red-ucdh", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png", sub: [
        { label: "Hub Red UCDH", href: "/red-ucdh" },
        { label: "Mensajes UCDH", href: "/sermones-ucdh" },
      ]},
    ],
    heroImage: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
  },
  {
    label: "Events", modal: true,
    items: [
      { label: "Calendario", href: "/calendario" },
      { label: "Categorías de Eventos", href: "/categorias-eventos" },
      { label: "✦ Gather in Grace", href: "/gather" },
      { label: "Check-In QR", href: "/checkin" },
    ],
    heroImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=60",
  },
  {
    label: "Community", modal: true,
    items: [
      { type: "section", label: "Comunidad" },
      { label: "Noticias", href: "/noticias" },
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Testimonios", href: "/testimonios" },
      { label: "Muro de Fe", href: "/muro-de-fe" },
      { label: "Directorio", href: "/directorio" },
      { type: "section", label: "Oración" },
      { label: "Muro de Oración", href: "/oracion" },
      { label: "Círculos de Oración", href: "/circulos-oracion" },
      { type: "section", label: "Ministerios" },
      { label: "Hub de Ministerios", href: "/ministerios-hub" },
      { label: "Voluntarios", href: "/voluntarios" },
      { label: "Casas de Vida", href: "/casas-de-vida" },
      { type: "section", label: "Dar" },
      { label: "Sembrar", href: "/donaciones" },
      { label: "Tienda UCDH", href: "/sanctuary" },
    ],
    heroImage: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
  },
  { label: "More", more: true },
];

/* Map pathname to active tab index */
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
  const [activeModal, setActiveModal] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [langOpen, setLangOpen] = useState(false);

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

  /* Bubble position */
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
    if (tab.more) { setMoreOpen(true); setActiveModal(null); return; }
    if (tab.modal) { setActiveModal(activeModal === tab.label ? null : tab.label); return; }
    if (tab.path) { setActiveModal(null); navigate(tab.path); window.scrollTo({ top: 0 }); }
  };

  return (
    <>
      {/* ═══ Top Pill Bar + Action Icons — single unified row ═══ */}
      <div
        className="lg:hidden fixed top-0 left-0 right-0 z-[52] flex items-center justify-between px-2.5"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 4px)" }}
      >
        {/* Pill segmented control */}
        <div
          ref={containerRef}
          className="relative flex items-center h-[38px] rounded-full shrink-0"
          style={{
            background: "rgba(28,28,30,0.82)",
            backdropFilter: "blur(30px) saturate(180%)",
            WebkitBackdropFilter: "blur(30px) saturate(180%)",
            border: "0.5px solid rgba(255,255,255,0.08)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.35)",
          }}
        >
          {/* Animated bubble */}
          {bubble.ready && activeIdx >= 0 && (
            <div
              className="absolute top-[3px] bottom-[3px] rounded-full pointer-events-none"
              style={{
                left: bubble.left + 2,
                width: bubble.width - 4,
                background: "rgba(209,171,92,0.18)",
                border: "0.5px solid rgba(209,171,92,0.22)",
                transition: "left 0.32s cubic-bezier(0.4, 0, 0.2, 1), width 0.32s cubic-bezier(0.4, 0, 0.2, 1)",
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
                className="relative z-10 font-sans font-semibold transition-colors duration-200"
                style={{
                  padding: "6px 10px",
                  fontSize: 12,
                  color: isActive ? "#D1AB5C" : "rgba(255,255,255,0.45)",
                  WebkitTapHighlightColor: "transparent",
                  letterSpacing: 0.1,
                  minHeight: "unset",
                  minWidth: "unset",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right action icons */}
        <div className="flex items-center gap-1 shrink-0 ml-1.5">
          <button
            onClick={() => setSearchOpen(true)}
            className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-white/60 active:text-ndfm-gold active:scale-90 transition-all"
            style={{ background: "rgba(28,28,30,0.75)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "0.5px solid rgba(255,255,255,0.06)", minHeight: "unset", minWidth: "unset" }}
          >
            <Search size={14} />
          </button>
          <button
            onClick={() => { navigate("/notificaciones"); window.scrollTo(0, 0); }}
            className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-white/60 active:text-ndfm-gold active:scale-90 transition-all relative"
            style={{ background: "rgba(28,28,30,0.75)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "0.5px solid rgba(255,255,255,0.06)", minHeight: "unset", minWidth: "unset" }}
          >
            <Bell size={14} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] bg-red-500 rounded-full flex items-center justify-center px-0.5">
                <span className="text-[7px] font-bold text-white leading-none">{unreadCount > 9 ? "9+" : unreadCount}</span>
              </span>
            )}
          </button>
          {/* Profile avatar */}
          <button
            onClick={() => { navigate("/perfil"); window.scrollTo(0, 0); }}
            className="w-[34px] h-[34px] rounded-full flex items-center justify-center overflow-hidden border border-ndfm-gold/40"
            style={{ background: "rgba(209,171,92,0.15)", minHeight: "unset", minWidth: "unset" }}
          >
            {user?.avatar_url ? (
              <img src={user.avatar_url} className="w-full h-full object-cover" alt="" />
            ) : (
              <User size={14} className="text-ndfm-gold" />
            )}
          </button>
        </div>
      </div>

      {/* Search */}
      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}

      {/* NavModal for Media, Events, Community */}
      {TABS.filter(t => t.modal).map(tab => (
        <NavModal
          key={tab.label}
          isOpen={activeModal === tab.label}
          onClose={() => setActiveModal(null)}
          label={tab.label.toUpperCase()}
          items={tab.items}
          heroImage={tab.heroImage}
        />
      ))}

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