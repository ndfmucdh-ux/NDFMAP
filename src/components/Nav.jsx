import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Search, Bell, User, Globe } from "lucide-react";
import SearchModal from "./SearchModal";
import NavModal from "./NavModal";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { useTenant } from "@/context/TenantContext";
import MobileTabBar from "./MobileTabBar";


const LEADER_ROLES = ["master_admin","admin","pastor","lider","worship_leader","av_team","production","floor_manager"];
const SUPER_EMAILS = ["pastords@me.com","endofchaos77@gmail.com"];

const navLinks = [
{
  label: "INICIO",
  href: "/",
  items: null
},
{
  label: "CRECER",
  href: "/devocionales",
  items: [
  { label: "Devocionales", href: "/devocionales" },
  { label: "Biblia Interactiva", href: "/biblia" },
  { label: "Planes de Lectura", href: "/planes-lectura" },
  { label: "Clases de Discipulado", href: "/clases-discipulado" },
  { label: "Rutas de Aprendizaje", href: "/rutas" },
  { label: "Retos Espirituales", href: "/retos" },
  { label: "Mentoría", href: "/mentoria" },
  { label: "Universidad: Dimensiones", href: "/universidad" },
  { label: "Notas Espirituales", href: "/notas" }]
},
{
  label: "CONECTAR",
  href: "/comunidad",
  items: [
  { type: "section", label: "Comunidad" },
  { label: "Noticias", href: "/noticias" },
  { label: "Chat Comunitario", href: "/chat" },
  { label: "Testimonios", href: "/testimonios" },
  { label: "Muro de Fe", href: "/muro-de-fe" },
  { label: "Directorio", href: "/directorio" },
  { label: "Miembros", href: "/miembros" },
  { type: "section", label: "Oración" },
  { label: "Muro de Oración", href: "/oracion" },
  { label: "Círculos de Oración", href: "/circulos-oracion" },
  { type: "section", label: "Ministerios" },
  { label: "Hub de Ministerios", href: "/ministerios-hub" },
  { label: "Voluntarios", href: "/voluntarios" },
  { label: "Casas de Vida", href: "/casas-de-vida" },
  { type: "section", label: "Dar" },
  { label: "Sembrar", href: "/donaciones" },
  { label: "Tienda UCDH", href: "/sanctuary" }]
},
{
  label: "VIVIR",
  href: "/calendario",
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
  { label: "En Vivo", href: "/transmision" }]
},
{
  label: "YO",
  href: "/perfil",
  items: [
  { label: "Mi Perfil", href: "/perfil" },
  { label: "Mis Envíos", href: "/mis-envios" },
  { label: "Notificaciones", href: "/notificaciones" },
  { label: "Encuestas", href: "/encuestas" },
  { label: "Formularios", href: "/formularios" },
  { label: "Novedades", href: "/changelog" }]
},
{
  label: "LÍDERES",
  href: "/leaders-dashboard",
  leaderOnly: true,
  items: [
  { label: "Dashboard", href: "/leaders-dashboard", leaderOnly: true },
  { label: "✦ Lumina Command", href: "/lumina", leaderOnly: true },
  { label: "Hub de Líderes", href: "/leaders-hub", leaderOnly: true },
  { label: "Tareas", href: "/tareas", leaderOnly: true },
  { label: "Personas CRM", href: "/people-crm", leaderOnly: true },
  { label: "Chat Pastoral", href: "/chat-pastoral", leaderOnly: true },
  { type: "section", label: "Celebración", leaderOnly: true },
  { label: "Planificador", href: "/service-planner", leaderOnly: true },
  { label: "A/V Team", href: "/av-team", leaderOnly: true },
  { label: "Producción", href: "/production-team", leaderOnly: true },
  { label: "Floor Managers", href: "/floor-managers", leaderOnly: true },
  { type: "section", label: "Administración", leaderOnly: true },
  { label: "Admin Centro", href: "/admin/centro", leaderOnly: true },
  { label: "Reportes", href: "/admin/reportes", leaderOnly: true },
  { label: "Panel Voluntarios", href: "/panel-voluntarios", leaderOnly: true },
  { label: "Guardería", href: "/guarderia", leaderOnly: true },
  { label: "Multi-Campus", href: "/campus", leaderOnly: true }]
}];


export default function Nav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { currentCampus } = useTenant();
  const campusLabel = currentCampus?.name ? `UCDH ${currentCampus.name}` : "UCDH";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Cmd+K / Ctrl+K global keyboard shortcut for search
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Check if a nav link is active (current page or child page)
  const isLinkActive = (link) => {
    if (link.href === "/" && location.pathname === "/") return true;
    if (link.href !== "/" && location.pathname.startsWith(link.href)) return true;
    if (link.items) return link.items.some(item => item.href && location.pathname === item.href);
    return false;
  };

  // Notification polling: 120s interval (MobileTabBar also reads same data)
  useEffect(() => {
    if (!user) return;
    const fetchNotifs = () => {
      base44.entities.Notificacion.list("-date", 30).then(res => {
        const myNotifs = res.filter(n => !n.user_email || n.user_email === user.email);
        setUnreadCount(myNotifs.filter(n => !n.read).length);
      }).catch(() => {});
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 120000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const scrollTo = (href) => {
    setMobileOpen(false);
    setActiveModal(null);
    if (href === '/') {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (href.startsWith('/#')) {
      const hash = href.substring(1);
      if (window.location.pathname === '/') {
        const el = document.querySelector(hash);
        if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          const el = document.querySelector(hash);
          if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' });
        }, 400);
      }
      return;
    }
    if (href.startsWith('/')) {
      navigate(href);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.querySelector(href);
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' });
  };

  return (
    <>
      <nav
        aria-label="Navegación principal"
        className={`fixed top-0 left-0 right-0 z-50 hidden lg:flex items-center justify-between px-6 lg:px-16 transition-all duration-400 ${
          scrolled
            ? "bg-[rgba(23,20,17,0.92)] backdrop-blur-xl border-b border-[rgba(209,171,92,0.15)]"
            : "bg-transparent"
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top)', height: 'calc(72px + env(safe-area-inset-top))' }}
      >
        {/* Brand */}
        <button onClick={() => scrollTo("/")} className="flex items-center gap-3">
          <img
            src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
            alt="Nación de Fe Michigan"
            className="h-12 w-12 object-contain rounded-full"
          />
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-[13px] font-black tracking-[3px] text-ndfm-gold leading-none">NDFM</span>
            <div className="h-px bg-[rgba(209,171,92,0.3)]" />
            <span className="font-sans text-[9px] font-semibold tracking-[2.5px] text-ndfm-gray leading-none">{campusLabel}</span>
          </div>
        </button>

        {/* Desktop links — click opens elegant modal card */}
        <ul className="hidden lg:flex items-center gap-1 list-none">
          {navLinks.filter(link => !link.leaderOnly || LEADER_ROLES.includes(user?.role) || SUPER_EMAILS.includes(user?.email)).map((link) =>
          <li key={link.label}>
              <button
              onClick={() => link.items ? setActiveModal(activeModal === link.label ? null : link.label) : scrollTo(link.href)}
              className={`font-sans text-[12px] font-medium px-3 py-2 transition-colors duration-200 relative group ${
                isLinkActive(link) ? "text-ndfm-gold" : "text-white/80 hover:text-ndfm-gold"
              }`}>
                {link.label}
                <span className={`absolute bottom-1 left-3 h-px bg-ndfm-gold transition-all duration-300 ${
                  isLinkActive(link) ? "w-[calc(100%-24px)]" : "w-0 group-hover:w-[calc(100%-24px)]"
                }`} />
              </button>
            </li>
          )}
        </ul>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative hidden lg:block">
            <button onClick={() => setLangOpen(!langOpen)} aria-label="Cambiar idioma" className="p-2 text-white/70 hover:text-ndfm-gold transition-colors flex items-center gap-1">
              <Globe size={18} />
            </button>
            {langOpen && (
              <div className="fixed inset-0 z-[100]" onClick={() => setLangOpen(false)}>
                <div className="absolute" style={{ top: 64, right: 120 }} onClick={e => e.stopPropagation()}>
                  <div className="bg-ndfm-surface/95 backdrop-blur-2xl border border-[rgba(209,171,92,0.25)] rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.5)] py-2 w-44 animate-fade-up">
                    <p className="font-sans text-[9px] font-bold text-ndfm-gold/50 uppercase tracking-[2px] px-4 py-2">Idioma</p>
                    {['es|🇪🇸 Español', 'en|🇺🇸 English', 'pt|🇧🇷 Português', 'fr|🇫🇷 Français', 'ht|🇭🇹 Kreyòl'].map(lang => {
                      const [code, name] = lang.split('|');
                      return (
                        <button key={code} onClick={() => {
                          setLangOpen(false);
                          document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                          document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.' + window.location.hostname + ';';
                          if (code === 'es') { window.location.reload(); return; }
                          document.cookie = 'googtrans=/es/' + code + '; path=/;';
                          document.cookie = 'googtrans=/es/' + code + '; path=/; domain=.' + window.location.hostname + ';';
                          const select = document.querySelector('.goog-te-combo');
                          if (select) { select.value = code; select.dispatchEvent(new Event('change')); }
                          else window.location.reload();
                        }} className="w-full text-left px-4 py-2.5 text-[13px] text-white/70 hover:bg-[rgba(209,171,92,0.08)] hover:text-ndfm-gold transition-all rounded-lg mx-1" style={{ width: 'calc(100% - 8px)' }}>
                          {name}
                        </button>
                      );
                    })}
                    <div id="google_translate_element" className="hidden" />
                  </div>
                </div>
              </div>
            )}
          </div>
          <button 
            onClick={() => navigate('/notificaciones')}
            aria-label={`Notificaciones${unreadCount > 0 ? ` (${unreadCount} sin leer)` : ''}`}
            className="p-2 text-white/70 hover:text-ndfm-gold transition-colors relative hidden lg:block"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] bg-red-500 rounded-full flex items-center justify-center px-0.5">
                <span className="text-[8px] font-bold text-white leading-none">{unreadCount > 9 ? "9+" : unreadCount}</span>
              </span>
            )}
          </button>
          <button 
            onClick={() => setSearchOpen(true)}
            aria-label="Buscar (⌘K)"
            className="p-2 text-white/70 hover:text-ndfm-gold transition-colors hidden lg:flex items-center gap-1.5"
          >
            <Search size={18} />
            <kbd className="font-sans text-[9px] text-white/20 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded">⌘K</kbd>
          </button>
          {/* Theme toggle removed - uses device system theme */}
          {user ? (
            <button onClick={() => { navigate('/perfil'); window.scrollTo(0,0); }} aria-label="Mi perfil" className="hidden lg:flex items-center justify-center w-9 h-9 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/50 overflow-hidden hover:scale-105 transition-transform ml-2 shrink-0">
              {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" alt="Perfil" /> : <User size={16} className="text-ndfm-gold" />}
            </button>
          ) : (
            <button
              onClick={() => scrollTo("/#visita")}
              className="hidden lg:flex items-center gap-1 bg-ndfm-gold text-ndfm-dark font-sans text-[13px] font-bold px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 ml-2">
              Planear Mi Visita →
            </button>
          )}

        </div>
      </nav>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Nav Modal — replaces hover dropdowns */}
      {navLinks.filter(link => link.items).map(link => (
        <NavModal
          key={link.label}
          isOpen={activeModal === link.label}
          onClose={() => setActiveModal(null)}
          label={link.label}
          items={link.items.filter(item => !item.leaderOnly || LEADER_ROLES.includes(user?.role) || SUPER_EMAILS.includes(user?.email))}
        />
      ))}

      <MobileTabBar />
    </>);

}