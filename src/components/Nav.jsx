import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Search, Bell, User, Globe } from "lucide-react";
import SearchModal from "./SearchModal";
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
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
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
    setActiveDropdown(null);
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

        {/* Desktop links */}
        <ul className="hidden lg:flex items-center gap-1 list-none">
          {navLinks.filter(link => !link.leaderOnly || LEADER_ROLES.includes(user?.role) || SUPER_EMAILS.includes(user?.email)).map((link) =>
          <li
            key={link.label}
            className="relative"
            onMouseEnter={() => link.items && setActiveDropdown(link.label)}
            onMouseLeave={() => setActiveDropdown(null)}>
            
              <button
              onClick={() => link.items ? setActiveDropdown(activeDropdown === link.label ? null : link.label) : scrollTo(link.href)}
              className={`font-sans text-[12px] font-medium px-3 py-2 transition-colors duration-200 relative group ${
                isLinkActive(link) ? "text-ndfm-gold" : "text-white/80 hover:text-ndfm-gold"
              }`}>
              
                {link.label}
                <span className={`absolute bottom-1 left-3 h-px bg-ndfm-gold transition-all duration-300 ${
                  isLinkActive(link) ? "w-[calc(100%-24px)]" : "w-0 group-hover:w-[calc(100%-24px)]"
                }`} />
              </button>

              {link.items && activeDropdown === link.label &&
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-72 z-50 animate-[fadeIn_0.15s_ease-out]">
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl shadow-2xl py-3 backdrop-blur-xl">
                  {link.items.filter(item => !item.leaderOnly || LEADER_ROLES.includes(user?.role) || SUPER_EMAILS.includes(user?.email)).map((item) =>
              item.type === "section" ? (
                <div key={item.label} className="px-4 pt-3 pb-1 first:pt-1">
                  <p className="font-sans text-[9px] font-bold text-ndfm-gold/50 uppercase tracking-[2px]">{item.label}</p>
                </div>
              ) : item.type === "pill" ? (
                <div key={item.label} className="px-3 py-1.5">
                  <button onClick={() => scrollTo(item.href)} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[rgba(209,171,92,0.1)] transition-all group/pill">
                    <img src={item.image} alt={item.label} className="w-11 h-11 rounded-lg object-cover object-top border border-ndfm-gold/30 shadow-md shrink-0" />
                    <div className="text-left">
                      <span className="font-sans text-[13px] font-bold text-ndfm-gold group-hover/pill:text-ndfm-gold-light transition-colors">{item.label}</span>
                      <span className="block font-sans text-[10px] text-white/35">Ver hub →</span>
                    </div>
                  </button>
                  {item.sub && item.sub.map(s => (
                    <button key={s.label} onClick={() => scrollTo(s.href)} className="w-full text-left pl-[60px] pr-4 py-1.5 font-sans text-[12px] text-white/50 hover:text-ndfm-gold hover:bg-[rgba(209,171,92,0.05)] transition-all flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-ndfm-gold/30" />
                      {s.label}
                    </button>
                  ))}
                </div>
              ) : (
              <button
                key={item.label}
                onClick={() => scrollTo(item.href)}
                className={`w-full text-left px-4 py-2.5 font-sans text-[13px] transition-all duration-150 flex items-center gap-2 ${
                  location.pathname === item.href
                    ? "text-ndfm-gold bg-ndfm-gold/8 font-bold"
                    : "text-white/70 hover:text-ndfm-gold hover:bg-[rgba(209,171,92,0.08)]"
                }`}>
                
                      <span className={`w-1.5 h-1.5 rounded-full ${location.pathname === item.href ? "bg-ndfm-gold" : "bg-ndfm-gold/30"}`} />
                      {item.label}
                    </button>
              ))}
              </div>
            </div>
            }
            </li>
          )}
        </ul>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative group hidden lg:block">
            <button className="p-2 text-white/70 hover:text-ndfm-gold transition-colors flex items-center gap-1">
              <Globe size={18} />
            </button>
            <div className="absolute top-full right-0 mt-0 pt-2 w-36 bg-transparent hidden group-hover:block hover:block z-50">
              <div className="bg-ndfm-surface border border-white/10 rounded-xl shadow-2xl py-2">
               {['es|🇪🇸 Español', 'en|🇺🇸 English', 'pt|🇧🇷 Português', 'fr|🇫🇷 Français', 'ht|🇭🇹 Kreyòl'].map(lang => {
                 const [code, name] = lang.split('|');
                 return (
                   <button key={code} onClick={() => {
                     // Clear stale cookies
                     document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                     document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.' + window.location.hostname + ';';
                     if (code === 'es') {
                       document.cookie = 'googtrans=; path=/;';
                       document.cookie = 'googtrans=; path=/; domain=.' + window.location.hostname + ';';
                       window.location.reload();
                       return;
                     }
                     // Set cookie for target language
                     document.cookie = 'googtrans=/es/' + code + '; path=/;';
                     document.cookie = 'googtrans=/es/' + code + '; path=/; domain=.' + window.location.hostname + ';';
                     // Try using existing dropdown first
                     const select = document.querySelector('.goog-te-combo');
                     if (select) {
                       select.value = code;
                       select.dispatchEvent(new Event('change'));
                     } else {
                       // Reload to trigger translate with cookie
                       window.location.reload();
                     }
                   }} className="w-full text-left px-4 py-2.5 text-[12px] text-white/70 hover:bg-white/5 hover:text-ndfm-gold transition-colors">
                     {name}
                   </button>
                 );
               })}
               <div id="google_translate_element" className="hidden" />
              </div>
            </div>
          </div>
          <button 
            onClick={() => navigate('/notificaciones')}
            className="p-2 text-white/70 hover:text-ndfm-gold transition-colors relative hidden lg:block"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full flex items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              </span>
            )}
          </button>
          <button 
            onClick={() => setSearchOpen(true)}
            className="p-2 text-white/70 hover:text-ndfm-gold transition-colors hidden lg:flex items-center gap-1.5"
          >
            <Search size={18} />
            <kbd className="font-sans text-[9px] text-white/20 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded">⌘K</kbd>
          </button>
          {/* Theme toggle removed - uses device system theme */}
          {user ? (
            <button onClick={() => { navigate('/perfil'); window.scrollTo(0,0); }} className="hidden lg:flex items-center justify-center w-9 h-9 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/50 overflow-hidden hover:scale-105 transition-transform ml-2 shrink-0">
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



      <MobileTabBar />
    </>);

}