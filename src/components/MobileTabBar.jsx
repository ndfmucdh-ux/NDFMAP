import { useState, useRef, useEffect } from "react";
import { Home, BookOpen, Users, User, LayoutGrid, X, Heart, Calendar, Play, MessageSquare, Download, Map, Bell, Search, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church, UsersRound, Zap } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import SearchModal from "./SearchModal";

const MORE_CATEGORIES = [
  {
    title: "Mensajes & Media",
    color: "from-amber-500 to-orange-600",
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
    items: [
      { label: "Devocionales", icon: BookOpen, href: "/devocionales" },
      { label: "Planes de Lectura", icon: BookOpen, href: "/planes-lectura" },
      { label: "Discipulado", icon: GraduationCap, href: "/clases-discipulado" },
      { label: "Rutas", icon: Map, href: "/rutas" },
    ]
  },
  {
    title: "Ministerios",
    color: "from-purple-500 to-violet-600",
    items: [
      { label: "Ministerios", icon: Church, href: "/ministerios-hub" },
      { label: "Equipo", icon: UsersRound, href: "/equipo-ministerial" },
      { label: "Voluntarios", icon: HandHeart, href: "/voluntarios" },
      { label: "Talentos", icon: Zap, href: "/directorio-talentos" },
    ]
  },
  {
    title: "Comunidad",
    color: "from-sky-500 to-cyan-600",
    items: [
      { label: "Noticias", icon: FileText, href: "/noticias" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
      { label: "Directorio", icon: Users, href: "/directorio" },
      { label: "Muro de Fe", icon: Flame, href: "/muro-de-fe" },
    ]
  },
  {
    title: "Oración & Fe",
    color: "from-rose-500 to-pink-600",
    items: [
      { label: "Oración", icon: Heart, href: "/oracion" },
      { label: "Círculos", icon: Heart, href: "/circulos-oracion" },
      { label: "Testimonios", icon: Award, href: "/testimonios" },
      { label: "Donaciones", icon: HandHeart, href: "/donaciones" },
    ]
  },
  {
    title: "Herramientas",
    color: "from-emerald-500 to-teal-600",
    items: [
      { label: "Calendario", icon: Calendar, href: "/calendario" },
      { label: "Encuestas", icon: ClipboardList, href: "/encuestas" },
      { label: "Formularios", icon: FileText, href: "/formularios" },
      { label: "Descargas", icon: Download, href: "/descargas" },
      { label: "Notas", icon: BookOpen, href: "/notas" },
      { label: "Alertas", icon: Bell, href: "/notificaciones" },
    ]
  },
];

const TABS = [
  { label: "Inicio", path: "/", icon: Home },
  { label: "Biblia", path: "/biblia", icon: BookOpen },
  { label: "Comunidad", path: "/comunidad", icon: Users },
  { label: "Perfil", path: "/perfil", icon: User },
  { label: "Más", path: null, icon: LayoutGrid },
];

export default function MobileTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const tabRefs = useRef([]);
  const [bubbleStyle, setBubbleStyle] = useState({ left: 0, width: 0, ready: false });
  const prevIdxRef = useRef(-1);

  const activeIdx = TABS.findIndex(t => t.path && location.pathname === t.path);

  // Measure and animate the bubble indicator from previous position
  useEffect(() => {
    const idx = activeIdx >= 0 ? activeIdx : -1;
    if (idx >= 0 && tabRefs.current[idx]) {
      const el = tabRefs.current[idx];
      const rect = el.getBoundingClientRect();
      const parent = el.parentElement.getBoundingClientRect();
      const newLeft = rect.left - parent.left + rect.width / 2 - 24;

      // On first render, skip animation by setting immediately
      if (!bubbleStyle.ready) {
        setBubbleStyle({ left: newLeft, width: 48, ready: true });
      } else {
        setBubbleStyle(prev => ({ ...prev, left: newLeft, width: 48 }));
      }
      prevIdxRef.current = idx;
    }
  }, [activeIdx, location.pathname]);

  return (
    <>
      {/* ═══ iOS Native Tab Bar ═══ */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[60]"
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom) + 2px)',
        }}
      >
        {/* Glass background layer */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to top, rgba(10,10,12,0.92), rgba(18,18,22,0.88))',
          backdropFilter: 'blur(40px) saturate(200%)',
          WebkitBackdropFilter: 'blur(40px) saturate(200%)',
          borderTop: '0.5px solid rgba(255,255,255,0.06)',
        }} />

        {/* Animated active bubble indicator */}
        {activeIdx >= 0 && bubbleStyle.ready && (
          <motion.div
            className="absolute top-[-1px] rounded-full"
            initial={false}
            animate={{
              left: bubbleStyle.left,
              width: bubbleStyle.width,
              scaleX: [1, 1.6, 1],
            }}
            transition={{ type: "spring", stiffness: 320, damping: 26, mass: 0.8 }}
            style={{ height: 3, originX: 0.5 }}
          >
            <div className="w-full h-full rounded-full bg-[#0A84FF] shadow-[0_0_8px_rgba(10,132,255,0.5)]" />
          </motion.div>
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
                  if (!tab.path) { setMoreOpen(true); return; }
                  navigate(tab.path);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex flex-col items-center justify-center flex-1 pb-1 relative"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                <motion.div
                  animate={active ? { scale: 1.15, y: -2 } : { scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                >
                  <TabIcon
                    size={22}
                    strokeWidth={active ? 2.2 : 1.6}
                    className={active ? "text-[#0A84FF]" : "text-[#636366]"}
                  />
                </motion.div>
                <span
                  className={`text-[10px] font-sans mt-0.5 ${active ? 'text-[#0A84FF] font-semibold' : 'text-[#636366] font-medium'}`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ═══ More Panel (Explore) ═══ */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="lg:hidden fixed inset-0 z-[55]"
            style={{
              background: 'rgba(10, 10, 10, 0.97)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
            }}
          >
            <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-3 border-b border-white/8">
              <h2 className="font-serif font-bold text-white text-[22px]">Explorar</h2>
              <div className="flex items-center gap-3">
                <button onClick={() => { setMoreOpen(false); setSearchOpen(true); }} className="p-2.5 bg-white/5 rounded-full text-[#8E8E93] active:text-[#0A84FF] border border-white/8" aria-label="Buscar">
                  <Search size={18} />
                </button>
                <button onClick={() => setMoreOpen(false)} className="p-2.5 bg-white/5 rounded-full text-[#8E8E93] active:text-white border border-white/8" aria-label="Cerrar">
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto px-4 pt-5" style={{ height: 'calc(100dvh - 130px)', paddingBottom: 'calc(16px)' }}>
              <div className="space-y-6">
                {MORE_CATEGORIES.map((cat, ci) => (
                  <motion.div
                    key={cat.title}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: ci * 0.05 }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-1.5 h-6 rounded-full bg-gradient-to-b ${cat.color}`} />
                      <h3 className="font-sans text-[13px] font-bold text-white/60 tracking-wide">{cat.title}</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {cat.items.map(item => {
                        const Icon = item.icon;
                        const active = location.pathname === item.href;
                        return (
                          <button
                            key={item.href}
                            onClick={() => { setMoreOpen(false); navigate(item.href); window.scrollTo(0, 0); }}
                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${active ? 'bg-[#0A84FF]/12 border border-[#0A84FF]/25' : 'bg-white/[0.03] border border-white/[0.06] active:bg-white/[0.08]'}`}
                            style={{ WebkitTapHighlightColor: 'transparent' }}
                          >
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-[#0A84FF]/20' : 'bg-white/[0.06]'}`}>
                              <Icon size={17} className={active ? "text-[#0A84FF]" : "text-[#8E8E93]"} />
                            </div>
                            <span className={`font-sans text-[13px] font-semibold text-left leading-tight ${active ? 'text-[#0A84FF]' : 'text-white/70'}`}>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Bottom close bar inside More panel */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-center" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
              <button onClick={() => setMoreOpen(false)}
                className="px-8 py-3 rounded-full bg-white/10 border border-white/15 text-white font-sans text-[13px] font-bold active:bg-white/20 transition-all"
                style={{ WebkitTapHighlightColor: 'transparent' }}>
                Cerrar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}