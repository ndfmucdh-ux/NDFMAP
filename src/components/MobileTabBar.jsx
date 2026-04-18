import { useState, useRef, useEffect } from "react";
import { Home, BookOpen, Users, User, LayoutGrid, X, Heart, Calendar, Play, MessageSquare, Download, Map, Bell, Search, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church, UsersRound, Zap, Globe, Share2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import SearchModal from "./SearchModal";

const MORE_FEATURED = [
  { label: "🔥 Retos Espirituales", desc: "Desafíos de fe por niveles", href: "/retos", color: "from-orange-500 to-red-600", img: "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=400&q=80" },
  { label: "📖 Devocionales", desc: "Reflexiones diarias", href: "/devocionales", color: "from-amber-500 to-orange-600", img: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=400&q=80" },
  { label: "🎯 Rutas de Fe", desc: "Tu camino de discipulado", href: "/rutas", color: "from-indigo-500 to-purple-600", img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&q=80" },
];

const MORE_CATEGORIES = [
  {
    title: "Mensajes & Media",
    color: "from-amber-500 to-orange-600",
    img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=80",
    items: [
      { label: "Mensajes", icon: Mic, href: "/mensajes-hub" },
      { label: "Predicaciones", icon: Play, href: "/blog-predicaciones" },
      { label: "En Vivo", icon: Play, href: "/transmision" },
      { label: "Galería", icon: Award, href: "/galeria" },
    ]
  },
  {
    title: "Crecimiento",
    color: "from-indigo-500 to-blue-600",
    img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=80",
    items: [
      { label: "Devocionales", icon: BookOpen, href: "/devocionales" },
      { label: "Planes de Lectura", icon: BookOpen, href: "/planes-lectura" },
      { label: "Discipulado", icon: GraduationCap, href: "/clases-discipulado" },
      { label: "Rutas", icon: Map, href: "/rutas" },
      { label: "Retos", icon: Flame, href: "/retos" },
      { label: "Mentoría", icon: Users, href: "/mentoria" },
      { label: "Suscripciones", icon: Heart, href: "/suscripciones" },
    ]
  },
  {
    title: "Ministerios",
    color: "from-purple-500 to-violet-600",
    img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=80",
    items: [
      { label: "Ministerios", icon: Church, href: "/ministerios-hub" },
      { label: "Equipo", icon: UsersRound, href: "/equipo-ministerial" },
      { label: "Voluntarios", icon: HandHeart, href: "/voluntarios" },
      { label: "Panel Vol.", icon: ClipboardList, href: "/panel-voluntarios" },
      { label: "Talentos", icon: Zap, href: "/directorio-talentos" },
      { label: "Casas", icon: Home, href: "/casas-de-vida" },
    ]
  },
  {
    title: "Comunidad",
    color: "from-sky-500 to-cyan-600",
    img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=80",
    items: [
      { label: "Noticias", icon: FileText, href: "/noticias" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
      { label: "Chat Pastoral", icon: MessageSquare, href: "/chat-pastoral" },
      { label: "Directorio", icon: Users, href: "/directorio" },
      { label: "Muro de Fe", icon: Flame, href: "/muro-de-fe" },
      { label: "Testimonios", icon: Award, href: "/testimonios" },
    ]
  },
  {
    title: "Oración & Fe",
    color: "from-rose-500 to-pink-600",
    img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=80",
    items: [
      { label: "Oración", icon: Heart, href: "/oracion" },
      { label: "Círculos", icon: Heart, href: "/circulos-oracion" },
      { label: "Testimonios", icon: Award, href: "/testimonios" },
      { label: "Semillas", icon: HandHeart, href: "/donaciones" },
    ]
  },
  {
    title: "Herramientas",
    color: "from-emerald-500 to-teal-600",
    img: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=80",
    items: [
      { label: "Eventos", icon: Calendar, href: "/categorias-eventos" },
      { label: "Calendario", icon: Calendar, href: "/calendario" },
      { label: "Celebración", icon: ClipboardList, href: "/service-planner", leaderOnly: true },
      { label: "Encuestas", icon: ClipboardList, href: "/encuestas" },
      { label: "Formularios", icon: FileText, href: "/formularios" },
      { label: "Descargas", icon: Download, href: "/descargas" },
      { label: "Mis Descargas", icon: Download, href: "/mis-descargas" },
      { label: "Notas", icon: BookOpen, href: "/notas" },
      { label: "Alertas", icon: Bell, href: "/notificaciones" },
      { label: "Check-In", icon: Users, href: "/checkin" },
      { label: "Asistencia", icon: ClipboardList, href: "/asistencia" },
      { label: "Biblioteca", icon: BookOpen, href: "/biblioteca" },
      { label: "Compartidos", icon: Share2, href: "/shared-data" },
      { label: "Tareas", icon: ClipboardList, href: "/tareas" },
    ]
  },
];

const TABS = [
  { label: "Inicio", path: "/", icon: Home },
  { label: "Biblia", path: "/biblia", icon: BookOpen },
  { label: "Comunidad", path: "/comunidad", icon: Users },
  { label: "Perfil", path: "/perfil", icon: User },
  { label: "Más", path: "__more__", icon: LayoutGrid },
];

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const tabRefs = useRef([]);
  const [bubbleLeft, setBubbleLeft] = useState(0);
  const [bubbleReady, setBubbleReady] = useState(false);

  useEffect(() => {
    if (user) {
      base44.entities.Notificacion.list("-date", 50).then(res => {
        const my = res.filter(n => !n.user_email || n.user_email === user.email);
        setUnreadCount(my.filter(n => !n.read).length);
      }).catch(() => {});
    }
  }, [user]);

  // Active index: "More" tab when panel is open, otherwise match route
  const activeIdx = moreOpen
    ? TABS.findIndex(t => t.path === "__more__")
    : TABS.findIndex(t => t.path !== "__more__" && location.pathname === t.path);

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
  }, [activeIdx, location.pathname, moreOpen]);

  return (
    <>
      {/* Top-right floating Search, Notifications & Language icons on mobile — vertical stack */}
      <div className="lg:hidden fixed top-0 right-0 z-[51] flex flex-col items-center gap-2 pr-2" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 10px)' }}>
        <button
          onClick={() => setSearchOpen(true)}
          className="w-11 h-11 rounded-2xl bg-[rgba(23,20,17,0.9)] backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/80 active:text-ndfm-gold transition-colors shadow-lg"
          aria-label="Buscar"
        >
          <Search size={18} />
        </button>
        <button
          onClick={() => { navigate('/notificaciones'); window.scrollTo(0,0); }}
          className="w-11 h-11 rounded-2xl bg-[rgba(23,20,17,0.9)] backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/80 active:text-ndfm-gold transition-colors shadow-lg relative"
          aria-label="Notificaciones"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-[9px] font-bold text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>
            </span>
          )}
        </button>
        <div className="relative group">
          <button
            className="w-11 h-11 rounded-2xl bg-[rgba(23,20,17,0.9)] backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/80 active:text-ndfm-gold transition-colors shadow-lg"
            aria-label="Idioma"
            onClick={() => {
              const el = document.getElementById('mobile-lang-menu');
              if (el) el.classList.toggle('hidden');
            }}
          >
            <Globe size={18} />
          </button>
          <div id="mobile-lang-menu" className="hidden absolute top-full right-0 mt-1 w-36 bg-[rgba(23,20,17,0.97)] backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl py-1 z-50">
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
          background: 'linear-gradient(to top, rgba(10,10,12,0.92), rgba(18,18,22,0.88))',
          backdropFilter: 'blur(40px) saturate(200%)',
          WebkitBackdropFilter: 'blur(40px) saturate(200%)',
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
            <div className="w-full h-full rounded-full bg-[#0A84FF] shadow-[0_0_8px_rgba(10,132,255,0.5)]" />
          </div>
        )}

        <div className="relative flex items-end justify-around h-[52px] px-2">
          {TABS.map((tab, i) => {
            const isMore = tab.path === "__more__";
            const active = isMore ? moreOpen : (tab.path && location.pathname === tab.path);
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.label}
                ref={el => tabRefs.current[i] = el}
                onClick={() => {
                  if (isMore) { setMoreOpen(true); return; }
                  navigate(tab.path);
                  window.scrollTo({ top: 0 });
                }}
                className="flex flex-col items-center justify-center flex-1 pb-1 relative"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                <div
                  className="will-change-transform"
                  style={{
                    transform: active ? 'scale(1.12) translateY(-2px)' : 'scale(1) translateY(0)',
                    transition: 'transform 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  }}
                >
                  <TabIcon
                    size={22}
                    strokeWidth={active ? 2.2 : 1.6}
                    style={{ transition: 'color 0.15s' }}
                    className={active ? "text-[#0A84FF]" : "text-[#636366]"}
                  />
                </div>
                <span
                  style={{ transition: 'color 0.15s' }}
                  className={`text-[10px] font-sans mt-0.5 ${active ? 'text-[#0A84FF] font-semibold' : 'text-[#636366] font-medium'}`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* More Panel */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[55]"
          style={{
            background: 'rgba(10, 10, 10, 0.97)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
          }}
        >
          <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+12px)] pb-2">
            <div>
              <h2 className="font-serif font-bold text-white text-[24px]">Explorar</h2>
              <p className="font-sans text-[10px] text-white/30 mt-0.5">Descubre todo lo que NDFM tiene para ti</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setMoreOpen(false); setSearchOpen(true); }} className="p-2.5 bg-white/5 rounded-full text-[#8E8E93] active:text-[#0A84FF] border border-white/8">
                <Search size={18} />
              </button>
              <button onClick={() => setMoreOpen(false)} className="p-2.5 bg-white/5 rounded-full text-[#8E8E93] active:text-white border border-white/8">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto px-4 pt-3" style={{ height: 'calc(100dvh - 130px)', paddingBottom: '16px' }}>
            {/* Featured Hero Cards */}
            <div className="flex gap-3 overflow-x-auto pb-4 -mx-1 px-1 snap-x snap-mandatory scrollbar-hide">
              {MORE_FEATURED.map(f => (
                <button key={f.href} onClick={() => { setMoreOpen(false); navigate(f.href); window.scrollTo(0, 0); }}
                  className="relative shrink-0 w-[200px] h-[110px] rounded-2xl overflow-hidden snap-start"
                  style={{ WebkitTapHighlightColor: 'transparent' }}>
                  <img src={f.img} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="font-sans text-[13px] font-bold text-white leading-tight">{f.label}</p>
                    <p className="font-sans text-[9px] text-white/50 mt-0.5">{f.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Categories */}
            <div className="space-y-5">
              {MORE_CATEGORIES.map((cat) => {
                const LEADER_ROLES = ["admin","pastor","lider","worship_leader","av_team","production","floor_manager"];
                const userRole = user?.role || "user";
                const filteredItems = cat.items.filter(item => !item.leaderOnly || LEADER_ROLES.includes(userRole));
                if (filteredItems.length === 0) return null;
                return (
                <div key={cat.title}>
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className={`w-1 h-5 rounded-full bg-gradient-to-b ${cat.color}`} />
                    <h3 className="font-sans text-[12px] font-bold text-white/50 tracking-wide uppercase">{cat.title}</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredItems.map(item => {
                      const Icon = item.icon;
                      const active = location.pathname === item.href;
                      return (
                        <button
                          key={item.href}
                          onClick={() => { setMoreOpen(false); navigate(item.href); window.scrollTo(0, 0); }}
                          className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl transition-all ${active ? 'bg-ndfm-gold/10 border border-ndfm-gold/25' : 'bg-white/[0.02] border border-white/[0.06] active:bg-white/[0.06]'}`}
                          style={{ WebkitTapHighlightColor: 'transparent' }}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? `bg-gradient-to-br ${cat.color}` : 'bg-white/[0.06]'}`}>
                            <Icon size={17} className={active ? "text-white" : "text-white/40"} />
                          </div>
                          <span className={`font-sans text-[13px] font-semibold text-left leading-tight ${active ? 'text-ndfm-gold' : 'text-white/65'}`}>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                );
              })}
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 flex justify-center" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
            <button onClick={() => setMoreOpen(false)}
              className="px-10 py-3 rounded-full bg-white/8 border border-white/12 text-white font-sans text-[13px] font-bold active:bg-white/15 transition-all backdrop-blur-xl"
              style={{ WebkitTapHighlightColor: 'transparent' }}>
              Cerrar
            </button>
          </div>
        </div>
      )}

      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}