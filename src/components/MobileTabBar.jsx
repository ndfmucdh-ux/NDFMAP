import { useState } from "react";
import { Home, BookOpen, Users, User, LayoutGrid, X, Heart, Calendar, Play, MessageSquare, Download, Map, Bell, Search, Globe, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import SearchModal from "./SearchModal";

const MORE_SECTIONS = [
  { label: "Mensajes", icon: Mic, href: "/mensajes-hub" },
  { label: "Predicaciones", icon: Play, href: "/blog-predicaciones" },
  { label: "En Vivo", icon: Play, href: "/transmision" },
  { label: "Devocionales", icon: BookOpen, href: "/devocionales" },
  { label: "Planes de Lectura", icon: BookOpen, href: "/planes-lectura" },
  { label: "Ministerios", icon: Church, href: "/ministerios-hub" },
  { label: "Calendario", icon: Calendar, href: "/calendario" },
  { label: "Oración", icon: Heart, href: "/oracion" },
  { label: "Círculos", icon: Heart, href: "/circulos-oracion" },
  { label: "Testimonios", icon: Award, href: "/testimonios" },
  { label: "Muro de Fe", icon: Flame, href: "/muro-de-fe" },
  { label: "Donaciones", icon: HandHeart, href: "/donaciones" },
  { label: "Chat", icon: MessageSquare, href: "/chat" },
  { label: "Noticias", icon: FileText, href: "/noticias" },
  { label: "Directorio", icon: Users, href: "/directorio" },
  { label: "Voluntarios", icon: HandHeart, href: "/voluntarios" },
  { label: "Discipulado", icon: GraduationCap, href: "/clases-discipulado" },
  { label: "Rutas", icon: Map, href: "/rutas" },
  { label: "Encuestas", icon: ClipboardList, href: "/encuestas" },
  { label: "Formularios", icon: FileText, href: "/formularios" },
  { label: "Descargas", icon: Download, href: "/descargas" },
  { label: "Notificaciones", icon: Bell, href: "/notificaciones" },
  { label: "Notas", icon: BookOpen, href: "/notas" },
];

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const tabs = [
    { label: "Inicio", path: "/", icon: Home },
    { label: "Biblia", path: "/biblia", icon: BookOpen },
    { label: "Comunidad", path: "/comunidad", icon: Users },
    { label: "Perfil", path: "/perfil", icon: User },
    { label: "Más", path: null, icon: LayoutGrid, action: () => setMoreOpen(true) },
  ];

  return (
    <>
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[rgba(28,28,30,0.85)] backdrop-blur-[24px] saturate-[1.8] border-t border-white/10 z-[60]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex justify-around items-center h-[55px] px-2">
          {tabs.map((tab) => {
            const active = tab.path && location.pathname === tab.path;
            return (
              <button
                key={tab.label}
                onClick={() => {
                  if (tab.action) { tab.action(); return; }
                  navigate(tab.path);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center w-full h-full pt-1 ${active ? 'text-ndfm-gold' : 'text-[#8E8E93] hover:text-white'} transition-colors`}
              >
                <tab.icon size={24} strokeWidth={active ? 2.5 : 2} className={active ? "fill-ndfm-gold/20" : ""} />
                <span className="text-[10px] font-sans font-medium mt-1 tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* More Panel */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-[70] bg-[rgba(15,13,11,0.97)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-3 border-b border-white/10">
              <h2 className="font-serif font-bold text-white text-[20px]">Explorar</h2>
              <div className="flex items-center gap-3">
                <button onClick={() => { setMoreOpen(false); setSearchOpen(true); }} className="p-2 text-white/60 hover:text-ndfm-gold"><Search size={20} /></button>
                <button onClick={() => setMoreOpen(false)} className="p-2 text-white/60 hover:text-white"><X size={22} /></button>
              </div>
            </div>
            <div className="overflow-y-auto pb-[120px]" style={{ height: 'calc(100dvh - 80px)' }}>
              <div className="grid grid-cols-4 gap-1 px-4 pt-4">
                {MORE_SECTIONS.map(item => {
                  const Icon = item.icon;
                  const active = location.pathname === item.href;
                  return (
                    <button
                      key={item.href}
                      onClick={() => { setMoreOpen(false); navigate(item.href); window.scrollTo(0, 0); }}
                      className={`flex flex-col items-center gap-1.5 py-4 rounded-2xl transition-all ${active ? 'bg-ndfm-gold/15 border border-ndfm-gold/30' : 'bg-white/5 border border-transparent hover:bg-white/8'}`}
                    >
                      <Icon size={22} className={active ? "text-ndfm-gold" : "text-white/60"} />
                      <span className={`font-sans text-[10px] font-semibold text-center leading-tight ${active ? 'text-ndfm-gold' : 'text-white/50'}`}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}