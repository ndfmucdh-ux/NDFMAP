import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, Search, Bell, User, Globe, Sun } from "lucide-react";
import SearchModal from "./SearchModal";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import MobileTabBar from "./MobileTabBar";

const navLinks = [
{
  label: "INICIO",
  href: "/",
  items: null
},
{
  label: "MENSAJES",
  href: "/mensajes-hub",
  items: [
  { label: "Blog de Predicaciones", href: "/blog-predicaciones" },
  { label: "Series de Predicaciones", href: "/series-predicaciones" },
  { label: "Predicadores", href: "/predicadores" },
  { label: "Galería y Media", href: "/galeria" }]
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
  { label: "Voluntarios", href: "/voluntarios" },
  { label: "Panel Voluntarios", href: "/panel-voluntarios" },
  { label: "Mentoría Personal", href: "/ministerio-mentores" }]
},
{
  label: "COMUNIDAD",
  href: "/comunidad",
  items: [
  { label: "La Biblia Interactiva", href: "/biblia" },
  { label: "Notas Espirituales", href: "/notas" },
  { label: "Control de Asistencia", href: "/asistencia" },
  { label: "Chat Comunitario", href: "/chat" },
  { label: "Rutas de Aprendizaje", href: "/rutas" },
  { label: "Planes de Lectura", href: "/planes-lectura" },
  { label: "Sistema de Oración", href: "/oracion" },
  { label: "Círculos de Oración", href: "/circulos-oracion" },
  { label: "Mentoría", href: "/mentoria" },
  { label: "Casas de Vida", href: "/casas-de-vida" },
  { label: "Biblioteca Multimedia", href: "/biblioteca" },
  { label: "Encuestas", href: "/encuestas" },
  { label: "Formularios", href: "/formularios" },
  { label: "Muro de Fe", href: "/muro-de-fe" },
  { label: "Testimonios", href: "/testimonios" },
  { label: "Directorio", href: "/directorio" },
  { label: "Onboarding", href: "/onboarding" }]
},
{ label: "NOTICIAS", href: "/noticias", items: null },
{ label: "CALENDARIO", href: "/calendario", items: [
  { label: "Próximos Eventos", href: "/calendario" },
  { label: "Planificador (Admin)", href: "/admin/planificador" },
  { label: "Centro de Comando (Admin)", href: "/admin/centro" }
]},
{ label: "EN VIVO", href: "/transmision", items: null },
{ label: "DAR", href: "/donaciones", items: null }];


export default function Nav() {
  const navigate = useNavigate();
  const { user } = useAuth();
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
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 lg:px-16 transition-all duration-400 ${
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
            <span className="font-sans text-[9px] font-semibold tracking-[2.5px] text-ndfm-gray leading-none">UCDH</span>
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
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-64 z-50">
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl shadow-2xl py-3">
                  {link.items.map((item) =>
              <button
                key={item.label}
                onClick={() => scrollTo(item.href)}
                className="w-full text-left px-4 py-2.5 font-sans text-[13px] text-white/70 hover:text-ndfm-gold hover:bg-[rgba(209,171,92,0.08)] transition-all duration-150 flex items-center gap-2">
                
                      <span className="w-1 h-1 rounded-full bg-ndfm-gold/40" />
                      {item.label}
                    </button>
              )}
              </div>
            </div>
            }
            </li>
          )}
        </ul>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative group">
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
          <button 
            onClick={() => {
              document.documentElement.classList.toggle('light');
              localStorage.setItem('ndfm-theme', document.documentElement.classList.contains('light') ? 'light' : 'dark');
            }}
            className="p-2 text-white/70 hover:text-ndfm-gold transition-colors hidden sm:block"
            title="Cambiar Tema (Claro/Oscuro)"
          >
            <Sun size={18} />
          </button>
          {user ? (
            <button onClick={() => { navigate('/perfil'); window.scrollTo(0,0); }} className="flex items-center justify-center w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/50 overflow-hidden hover:scale-105 transition-transform ml-1 lg:ml-2 shrink-0">
              {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" alt="Perfil" /> : <User size={16} className="text-ndfm-gold" />}
            </button>
          ) : (
            <>
              <button
                onClick={() => scrollTo("/#visita")}
                className="hidden lg:flex items-center gap-1 bg-ndfm-gold text-ndfm-dark font-sans text-[13px] font-bold px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 ml-2">
                Planear Mi Visita →
              </button>
              <button onClick={() => { navigate('/perfil'); window.scrollTo(0,0); }} className="flex lg:hidden items-center justify-center w-8 h-8 rounded-full bg-white/10 border border-white/20 ml-1 shrink-0">
                <User size={14} className="text-white/70" />
              </button>
            </>
          )}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 text-white">
            
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile overlay */}
      {mobileOpen &&
      <div className="fixed inset-0 z-40 bg-ndfm-dark flex flex-col pt-[72px] px-6 pb-10 overflow-y-auto">
          {navLinks.map((link) =>
        <div key={link.label}>
              <button
            onClick={() => link.items ? null : scrollTo(link.href)}
            className="w-full text-left py-4 font-sans text-[18px] font-semibold text-white border-b border-white/10 flex items-center justify-between">
            
                {link.label}
                {link.items && <span className="text-ndfm-gold text-sm">›</span>}
              </button>
              {link.items &&
          <div className="pl-4 bg-white/5 mb-1 rounded-b-xl">
                  {link.items.map((item) =>
            <button
              key={item.label}
              onClick={() => scrollTo(item.href)}
              className="w-full text-left py-3 font-sans text-[14px] text-white/60 border-b border-white/5 last:border-0">
              
                      {item.label}
                    </button>
            )}
                </div>
          }
            </div>
        )}
          <button
          onClick={() => scrollTo("/#visita")}
          className="mt-8 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full mb-24">
          
            Planear Mi Visita →
          </button>
        </div>
      }
      <MobileTabBar />
    </>);

}