import { useState, useRef, useEffect } from "react";
import { Home, BookOpen, Heart, CalendarDays, User, X, Bell, Search, Globe } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SearchModal from "./SearchModal";
import NavModal from "./NavModal";

/* Tab labels map to the nav link labels defined in Nav.jsx */
const MODAL_ITEMS = {
  "Crecer": {
    label: "CRECER",
    items: [
      { label: "Devocionales", href: "/devocionales" },
      { label: "Biblia Interactiva", href: "/biblia" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Clases de Discipulado", href: "/clases-discipulado" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Retos Espirituales", href: "/retos" },
      { label: "Mentoría", href: "/mentoria" },
      { label: "Universidad: Dimensiones", href: "/universidad" },
      { label: "Notas Espirituales", href: "/notas" },
    ],
  },
  "Conectar": {
    label: "CONECTAR",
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
  },
  "Vivir": {
    label: "VIVIR",
    items: [
      { type: "section", label: "Eventos" },
      { label: "Calendario", href: "/calendario" },
      { label: "Categorías de Eventos", href: "/categorias-eventos" },
      { label: "✦ Gather in Grace", href: "/gather" },
      { type: "section", label: "Mensajes" },
      { label: "Blog de Predicaciones", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Audio & Podcasts", href: "/audio-sermones" },
      { label: "Predicadores", href: "/predicadores" },
      { type: "pill", label: "Red Ap. FCD", href: "/red-fcd", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png", sub: [
        { label: "Hub Red FCD", href: "/red-fcd" },
        { label: "Directorio FCD", href: "/directorio-fcd" },
        { label: "Mensajes FCD", href: "/sermones-fcd" },
        { label: "Tienda FCD", href: "/tienda-fcd" },
        { label: "Multi-Site FCD", href: "/multi-site-fcd" },
      ]},
      { type: "pill", label: "Red Ap. UCDH", href: "/red-ucdh", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png", sub: [
        { label: "Hub Red UCDH", href: "/red-ucdh" },
        { label: "Mensajes UCDH", href: "/sermones-ucdh" },
        { label: "Multi-Site UCDH", href: "/multi-site-ucdh" },
      ]},
      { type: "section", label: "Media" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },
  "Yo": {
    label: "YO",
    items: [
      { label: "Mi Perfil", href: "/perfil" },
      { label: "Mis Envíos", href: "/mis-envios" },
      { label: "Notificaciones", href: "/notificaciones" },
      { label: "Encuestas", href: "/encuestas" },
      { label: "Formularios", href: "/formularios" },
      { label: "Novedades", href: "/changelog" },
    ],
  },
};

const TABS = [
  { label: "Inicio", path: "/", icon: Home, color: "text-amber-400", glow: "bg-amber-400/10" },
  { label: "Crecer", path: "/devocionales", icon: BookOpen, color: "text-sky-400", glow: "bg-sky-400/10", hasModal: true },
  { label: "Conectar", path: "/comunidad", icon: Heart, color: "text-emerald-400", glow: "bg-emerald-400/10", hasModal: true },
  { label: "Vivir", path: "/calendario", icon: CalendarDays, color: "text-violet-400", glow: "bg-violet-400/10", hasModal: true },
  { label: "Yo", path: "/perfil", icon: User, color: "text-rose-400", glow: "bg-rose-400/10", hasModal: true },
];

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const tabRefs = useRef([]);
  const [bubbleLeft, setBubbleLeft] = useState(0);
  const [bubbleReady, setBubbleReady] = useState(false);

  // Notification polling: 120s interval — reduced from 50 to 30 records
  useEffect(() => {
    if (!user) return;
    const fetchNotifs = () => {
      base44.entities.Notificacion.list("-date", 30).then(res => {
        const my = res.filter(n => !n.user_email || n.user_email === user.email);
        setUnreadCount(my.filter(n => !n.read).length);
      }).catch(() => {});
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 120000);
    return () => clearInterval(interval);
  }, [user]);

  // Active index: match current route to tabs
  const activeIdx = TABS.findIndex(t => t.path && location.pathname === t.path);

  // Position the bubble indicator with CSS transition
  useEffect(() => {
    const idx = activeIdx >= 0 ? activeIdx : -1;
    if (idx >= 0 && tabRefs.current[idx]) {
      const el = tabRefs.current[idx];
      const rect = el.getBoundingClientRect();
      const parent = el.parentElement.getBoundingClientRect();
      const newLeft = rect.left - parent.left + rect.width / 2 - 24;
      setBubbleLeft(newLeft);
      if (!bubbleReady) setBubbleReady(true);
    }
  }, [activeIdx, location.pathname]);

  return (
    <>
      {/* Top-right floating Search, Notifications & Language icons on mobile — vertical stack */}
      <div className="lg:hidden fixed top-0 right-0 z-[51] flex flex-col items-center gap-1.5 pr-2" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
        <button
          onClick={() => setSearchOpen(true)}
          className="w-10 h-10 rounded-2xl bg-[rgba(23,20,17,0.92)] backdrop-blur-xl border border-white/12 flex items-center justify-center text-white/80 active:text-ndfm-gold active:scale-90 transition-all shadow-lg"
          aria-label="Buscar"
        >
          <Search size={17} />
        </button>
        <button
          onClick={() => { navigate('/notificaciones'); window.scrollTo(0,0); }}
          className="w-10 h-10 rounded-2xl bg-[rgba(23,20,17,0.92)] backdrop-blur-xl border border-white/12 flex items-center justify-center text-white/80 active:text-ndfm-gold active:scale-90 transition-all shadow-lg relative"
          aria-label="Notificaciones"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-red-500 rounded-full flex items-center justify-center" style={{ width: 18, height: 18 }}>
              <span className="text-[8px] font-bold text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>
            </span>
          )}
        </button>
        <button
          className="w-10 h-10 rounded-2xl bg-[rgba(23,20,17,0.92)] backdrop-blur-xl border border-white/12 flex items-center justify-center text-white/80 active:text-ndfm-gold active:scale-90 transition-all shadow-lg"
          aria-label="Idioma"
          onClick={() => {
            const el = document.getElementById('mobile-lang-menu');
            if (el) el.classList.toggle('hidden');
          }}
        >
          <Globe size={17} />
        </button>
        <div className="relative">
          <div id="mobile-lang-menu" className="hidden absolute top-0 right-full mr-2 w-36 bg-[rgba(23,20,17,0.97)] backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl py-1 z-50">
            {[['es','🇪🇸 Español'],['en','🇺🇸 English'],['pt','🇧🇷 Português'],['fr','🇫🇷 Français'],['ht','🇭🇹 Kreyòl']].map(([code, name]) => (
              <button key={code} onClick={() => {
                document.getElementById('mobile-lang-menu')?.classList.add('hidden');
                document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.' + window.location.hostname + ';';
                if (code === 'es') { window.location.reload(); return; }
                document.cookie = 'googtrans=/es/' + code + '; path=/;';
                document.cookie = 'googtrans=/es/' + code + '; path=/; domain=.' + window.location.hostname + ';';
                const select = document.querySelector('.goog-te-combo');
                if (select) { select.value = code; select.dispatchEvent(new Event('change')); }
                else window.location.reload();
              }} className="w-full text-left px-4 py-2.5 text-[12px] text-white/70 hover:bg-white/5 hover:text-ndfm-gold transition-colors">
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* iOS Native Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[60]"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 2px)' }}
      >
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to top, rgba(10,10,12,0.95), rgba(18,18,22,0.92))',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderTop: '0.5px solid rgba(255,255,255,0.06)',
        }} />

        {/* Bubble indicator — pure CSS transition */}
        {activeIdx >= 0 && bubbleReady && (
          <div
            className="absolute top-[-1px] rounded-full"
            style={{
              left: bubbleLeft,
              width: 48,
              height: 3,
              transition: 'left 0.28s cubic-bezier(0.25, 0.1, 0.25, 1)',
            }}
          >
            <div className={`w-full h-full rounded-full ${activeIdx >= 0 ? TABS[activeIdx]?.glow?.replace('/10', '') || 'bg-ndfm-gold' : 'bg-ndfm-gold'} shadow-[0_0_8px_rgba(209,171,92,0.5)]`} style={{ background: activeIdx === 0 ? '#fbbf24' : activeIdx === 1 ? '#38bdf8' : activeIdx === 2 ? '#34d399' : activeIdx === 3 ? '#a78bfa' : activeIdx === 4 ? '#fb7185' : '#D1AB5C' }} />
          </div>
        )}

        <div className="relative flex items-end justify-around h-[52px] px-2">
          {TABS.map((tab, i) => {
            const active = tab.path && location.pathname === tab.path;
            const TabIcon = tab.icon;
            return (
              <button
              key={tab.label}
              ref={el => tabRefs.current[i] = el}
              onClick={() => {
                if (tab.hasModal && MODAL_ITEMS[tab.label]) {
                  setActiveModal(activeModal === tab.label ? null : tab.label);
                } else {
                  navigate(tab.path);
                  window.scrollTo({ top: 0 });
                }
              }}
              className="flex flex-col items-center justify-center flex-1 pb-1 relative"
              style={{ WebkitTapHighlightColor: 'transparent' }}
              >
              <div
                className="relative"
                style={{
                  transform: active ? 'scale(1.12) translateY(-2px)' : 'scale(1) translateY(0)',
                  transition: 'transform 0.2s cubic-bezier(0.25,0.1,0.25,1)',
                }}
              >
                {active && (
                  <div className={`absolute inset-[-4px] rounded-xl ${tab.glow} opacity-40`} />
                )}
                <TabIcon
                  size={22}
                  strokeWidth={active ? 2.2 : 1.6}
                  style={{ transition: 'color 0.15s' }}
                  className={active ? `${tab.color} relative z-10` : "text-[#636366]"}
                />
              </div>
              <span
                className={`text-[10px] font-sans mt-0.5 transition-opacity duration-200 ${active ? `${tab.color} font-semibold` : 'text-[#636366] font-medium opacity-70'}`}
              >
                {tab.label}
              </span>
              </button>
            );
          })}
        </div>
      </nav>

      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}

      {/* Mobile NavModal sheets */}
      {Object.entries(MODAL_ITEMS).map(([key, config]) => (
        <NavModal
          key={key}
          isOpen={activeModal === key}
          onClose={() => setActiveModal(null)}
          label={config.label}
          items={config.items}
        />
      ))}
    </>
  );
}