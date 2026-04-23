import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, Search, Bell, User, Globe } from "lucide-react";
import SearchModal from "./SearchModal";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { useTenant } from "@/context/TenantContext";
import MobileTabBar from "./MobileTabBar";


const navLinks = [
{
  label: "INICIO",
  href: "/",
  items: [
  { label: "Página Principal", href: "/" },
  { label: "Guía Virtual", href: "/virtual-tour" },
  { label: "Equipo Ministerial", href: "/equipo-ministerial" }]
},
{
  label: "MENSAJES",
  href: "/mensajes-hub",
  items: [
  { label: "Blog de Predicaciones", href: "/blog-predicaciones" },
  { label: "Series de Predicaciones", href: "/series-predicaciones" },
  { label: "Predicadores", href: "/predicadores" },
  { type: "pill", label: "Red Ap. FCD", href: "/red-fcd", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png", sub: [
    { label: "Hub Red FCD", href: "/red-fcd" },
    { label: "Mensajes FCD", href: "/sermones-fcd" },
    { label: "Ap. Rafael Mojica", href: "/apostoles" },
    { label: "Ap. Claribel Mojica", href: "/ap-claribel-mojica" },
  ]},
  { type: "pill", label: "Red Ap. UCDH", href: "/red-ucdh", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png", sub: [
    { label: "Mensajes UCDH", href: "/sermones-ucdh" },
    { label: "Ap. Danny Soria", href: "/ap-danny-soria" },
    { label: "Ap. Damaris Soria", href: "/ap-damaris-soria" },
  ]},
  { label: "Galería y Media", href: "/galeria" },
  { label: "En Vivo", href: "/transmision" }]
},
{
  label: "DISCIPULADO",
  href: "/devocionales",
  items: [
  { label: "Devocionales", href: "/devocionales" },
  { label: "Planes de Lectura", href: "/planes-lectura" },
  { label: "Rutas de Aprendizaje", href: "/rutas" },
  { label: "La Biblia Interactiva", href: "/biblia" },
  { label: "Clases de Discipulado", href: "/clases-discipulado" },
  { label: "Universidad: Dimensiones", href: "/universidad" }]
},
{
  label: "MINISTERIOS",
  href: "/ministerios-hub",
  items: [
  { label: "SuperKids", href: "/superkids" },
  { label: "YouthVerse", href: "/youthverse" },
  { label: "Hijas del Rey", href: "/hijas-del-rey" },
  { label: "Hijos del Rey", href: "/hijos-del-rey" },
  { label: "Matrimonios de Influencia", href: "/matrimonios" },
  { label: "Casas de Vida", href: "/casas-de-vida" },
  { label: "Mentoría", href: "/mentoria" },
  { label: "Voluntarios", href: "/voluntarios" },
  { label: "Panel Voluntarios", href: "/panel-voluntarios" },
  { label: "Mentoría Personal", href: "/ministerio-mentores" },
  { label: "Directorio de Talentos", href: "/directorio-talentos" },
  { label: "Guardería UCDH", href: "/guarderia" },
  { label: "Hub de Líderes", href: "/leaders-hub", leaderOnly: true },
  { label: "Dashboard Líderes", href: "/leaders-dashboard", leaderOnly: true }]
},
{
  label: "COMUNIDAD",
  href: "/comunidad",
  items: [
  { label: "Noticias", href: "/noticias" },
  { label: "Chat Comunitario", href: "/chat" },
  { label: "Sistema de Oración", href: "/oracion" },
  { label: "Canal de Oración", href: "/canal-oracion" },
  { label: "Círculos de Oración", href: "/circulos-oracion" },
  { label: "Testimonios", href: "/testimonios" },
  { label: "Muro de Fe", href: "/muro-de-fe" },
  { label: "Directorio", href: "/directorio" },
  { label: "Notas Espirituales", href: "/notas" },
  { label: "Biblioteca Multimedia", href: "/biblioteca" },
  { label: "Encuestas", href: "/encuestas" },
  { label: "Formularios", href: "/formularios" },
  { label: "Control de Asistencia", href: "/asistencia" }]
},
{ label: "CALENDARIO", href: "/calendario", items: [
  { label: "✦ Gather in Grace", href: "/gather" },
  { label: "Categorías de Eventos", href: "/categorias-eventos" },
  { label: "Próximos Eventos", href: "/calendario" },
  { label: "Celebración Semanal", href: "/service-planner", leaderOnly: true },
  { label: "A/V Team", href: "/av-team", leaderOnly: true },
  { label: "Production Team", href: "/production-team", leaderOnly: true },
  { label: "Floor Managers", href: "/floor-managers", leaderOnly: true },
  { label: "Planificador (Admin)", href: "/admin/planificador", leaderOnly: true },
  { label: "Centro de Comando (Admin)", href: "/admin/centro", leaderOnly: true },
  { label: "Crecimiento (Admin)", href: "/admin/crecimiento", leaderOnly: true }
]},
{ label: "COMPARTIR", href: "/shared-data", items: null },
{ label: "TAREAS", href: "/tareas", items: null },
{ label: "PERSONAS", href: "/people-crm", items: null },
{ label: "DAR", href: "/donaciones", items: null },
{ label: "TIENDA", href: "/sanctuary", items: null },
{ label: "NOVEDADES", href: "/changelog", items: null },
{ label: "CAMPUS", href: "/campus", items: [
  { label: "Hub Multi-Campus", href: "/campus" },
  { label: "Red UCDH Multi-Site", href: "/multi-site-ucdh" },
  { label: "Red FCD Multi-Site", href: "/multi-site-fcd" },
  { label: "Reportes por Campus", href: "/admin/campus-reportes", leaderOnly: true }
]}];


export default function Nav() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentCampus } = useTenant();
  const campusLabel = currentCampus?.name ? `UCDH ${currentCampus.name}` : "UCDH";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      const fetchNotifs = () => {
        base44.entities.Notificacion.list("-date", 50).then(res => {
          const myNotifs = res.filter(n => !n.user_email || n.user_email === user.email);
          setUnreadCount(myNotifs.filter(n => !n.read).length);
        }).catch(e => console.error("Error fetching notifs:", e));
      };
      fetchNotifs();
      const interval = setInterval(fetchNotifs, 10000);
      return () => clearInterval(interval);
    }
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
          {navLinks.map((link) =>
          <li
            key={link.label}
            className="relative"
            onMouseEnter={() => link.items && setActiveDropdown(link.label)}
            onMouseLeave={() => setActiveDropdown(null)}>
            
              <button
              onClick={() => link.items ? setActiveDropdown(activeDropdown === link.label ? null : link.label) : scrollTo(link.href)}
              className="font-sans text-[12px] font-medium text-white/80 px-3 py-2 hover:text-ndfm-gold transition-colors duration-200 relative group">
              
                {link.label}
                <span className="absolute bottom-1 left-3 w-0 h-px bg-ndfm-gold group-hover:w-[calc(100%-24px)] transition-all duration-300" />
              </button>

              {link.items && activeDropdown === link.label &&
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-72 z-50">
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl shadow-2xl py-3">
                  {link.items.filter(item => !item.leaderOnly || ["master_admin","admin","pastor","lider","worship_leader","av_team","production","floor_manager"].includes(user?.role) || ["pastords@me.com","endofchaos77@gmail.com"].includes(user?.email)).map((item) =>
              item.type === "pill" ? (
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
                className="w-full text-left px-4 py-2.5 font-sans text-[13px] text-white/70 hover:text-ndfm-gold hover:bg-[rgba(209,171,92,0.08)] transition-all duration-150 flex items-center gap-2">
                
                      <span className="w-1 h-1 rounded-full bg-ndfm-gold/40" />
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
            className="p-2 text-white/70 hover:text-ndfm-gold transition-colors hidden lg:block"
          >
            <Search size={18} />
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