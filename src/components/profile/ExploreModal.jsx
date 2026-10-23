import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import ModalPortal from "@/components/shared/ModalPortal";
import { visibleNavigation } from '@/components/navigation/navigationVisibility';
import { X, Search, BookOpen, Play, Calendar, Heart, MessageSquare, Download, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church, UsersRound, Zap, Users, Home, Map, Share2, Headphones, Bot, BarChart3, ShoppingBag, Settings, Shield, Baby, Music, Tv, Footprints } from "lucide-react";

const LEADER_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const MEMBER_CATEGORIES = [
  {
    title: "Mi Fe",
    icon: BookOpen,
    gradient: "from-violet-600/40 to-indigo-700/30",
    border: "border-violet-400/30",
    items: [
      { label: "Biblia", icon: BookOpen, href: "/biblia" },
      { label: "Devocionales", icon: BookOpen, href: "/devocionales" },
      { label: "Planes", icon: Map, href: "/planes-lectura" },
      { label: "Discipulado", icon: GraduationCap, href: "/clases-discipulado" },
      { label: "Rutas", icon: Map, href: "/rutas" },
      { label: "Retos", icon: Flame, href: "/retos" },
      { label: "Universidad", icon: GraduationCap, href: "/universidad" },
    ]
  },
  {
    title: "Mensajes & Media",
    icon: Mic,
    gradient: "from-amber-600/40 to-orange-700/30",
    border: "border-amber-400/30",
    items: [
      { label: "Mensajes", icon: Mic, href: "/mensajes-hub" },
      { label: "Predicaciones", icon: Play, href: "/blog-predicaciones" },
      { label: "Audio", icon: Headphones, href: "/audio-sermones" },
      { label: "En Vivo", icon: Play, href: "/transmision" },
      { label: "Galería", icon: Award, href: "/galeria" },
    ]
  },
  {
    title: "Redes Apostólicas",
    icon: Church,
    gradient: "from-ndfm-gold/40 to-amber-800/30",
    border: "border-ndfm-gold/30",
    items: [
      { label: "Red FCD", icon: Church, href: "/red-fcd" },
      { label: "Dir. FCD", icon: Users, href: "/directorio-fcd" },
      { label: "Red Ap. Despertar", icon: Church, href: "/red-ucdh" },
      { label: "Apóstoles", icon: Users, href: "/apostoles" },
    ]
  },
  {
    title: "Comunidad",
    icon: Users,
    gradient: "from-emerald-600/40 to-teal-700/30",
    border: "border-emerald-400/30",
    items: [
      { label: "Noticias", icon: FileText, href: "/noticias" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
      { label: "Oración", icon: Heart, href: "/oracion" },
      { label: "Testimonios", icon: Award, href: "/testimonios" },
      { label: "Muro de Fe", icon: Flame, href: "/muro-de-fe" },
      { label: "Directorio", icon: Users, href: "/directorio" },
    ]
  },
  {
    title: "Ministerios",
    icon: Church,
    gradient: "from-rose-600/40 to-pink-700/30",
    border: "border-rose-400/30",
    items: [
      { label: "Ministerios", icon: Church, href: "/ministerios-hub" },
      { label: "Voluntarios", icon: HandHeart, href: "/voluntarios" },
      { label: "Mentoría", icon: Users, href: "/mentoria" },
      { label: "Casas", icon: Home, href: "/casas-de-vida" },
      { label: "Talentos", icon: Zap, href: "/directorio-talentos" },
    ]
  },
  {
    title: "Herramientas",
    icon: ClipboardList,
    gradient: "from-sky-600/40 to-blue-700/30",
    border: "border-sky-400/30",
    items: [
      { label: "Eventos", icon: Calendar, href: "/categorias-eventos" },
      { label: "Calendario", icon: Calendar, href: "/calendario" },
      { label: "Notas", icon: BookOpen, href: "/notas" },
      { label: "Descargas", icon: Download, href: "/descargas" },
      { label: "Encuestas", icon: ClipboardList, href: "/encuestas" },
      { label: "Formularios", icon: FileText, href: "/formularios" },
      { label: "Biblioteca", icon: BookOpen, href: "/biblioteca" },
      { label: "Compartidos", icon: Share2, href: "/shared-data" },
      { label: "Asistente IA", icon: Bot, href: "/asistente-ia" },
    ]
  },
  {
    title: "Dar & Tienda",
    icon: HandHeart,
    gradient: "from-ndfm-gold/40 to-yellow-700/30",
    border: "border-ndfm-gold/30",
    items: [
      { label: "Sembrar", icon: HandHeart, href: "/donaciones" },
      { label: "Awaken Collective Store", icon: ShoppingBag, href: "/sanctuary" },
      { label: "Tienda FCD", icon: ShoppingBag, href: "/tienda-fcd" },
    ]
  },
];

const LEADER_CATEGORIES = [
  {
    title: "Liderazgo",
    icon: Shield,
    gradient: "from-amber-500/40 to-red-700/30",
    border: "border-amber-400/30",
    leaderOnly: true,
    items: [
      { label: "Dashboard", icon: BarChart3, href: "/leaders-dashboard" },
      { label: "Lumina", icon: Zap, href: "/lumina" },
      { label: "Hub Líderes", icon: Shield, href: "/leaders-hub" },
      { label: "Tareas", icon: ClipboardList, href: "/tareas" },
      { label: "CRM", icon: Users, href: "/people-crm" },
      { label: "Chat Pastoral", icon: MessageSquare, href: "/chat-pastoral" },
      { label: "Equipo", icon: UsersRound, href: "/equipo-ministerial" },
      { label: "Guardería", icon: Baby, href: "/guarderia" },
    ]
  },
  {
    title: "Celebración",
    icon: Music,
    gradient: "from-fuchsia-600/40 to-purple-700/30",
    border: "border-fuchsia-400/30",
    leaderOnly: true,
    items: [
      { label: "Planificador", icon: Music, href: "/service-planner" },
      { label: "A/V Team", icon: Tv, href: "/av-team" },
      { label: "Producción", icon: Tv, href: "/production-team" },
      { label: "Floor Mgr", icon: Footprints, href: "/floor-managers" },
    ]
  },
  {
    title: "Administración",
    icon: Settings,
    gradient: "from-slate-500/40 to-zinc-700/30",
    border: "border-slate-400/30",
    leaderOnly: true,
    items: [
      { label: "Centro Admin", icon: Settings, href: "/admin/centro" },
      { label: "Reportes", icon: BarChart3, href: "/admin/reportes" },
      { label: "Pastoral", icon: Heart, href: "/admin/pastoral" },
      { label: "Análisis", icon: BarChart3, href: "/admin/analisis" },
      { label: "Multi-Campus", icon: Church, href: "/campus" },
    ]
  },
];

export default function ExploreModal({ onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isLeader = LEADER_ROLES.includes(user?.role || "user");
  const [search, setSearch] = useState("");

  const allCats = visibleNavigation(isLeader ? [...MEMBER_CATEGORIES, ...LEADER_CATEGORIES] : MEMBER_CATEGORIES);

  const filteredCats = search.length >= 2
    ? allCats.map(c => ({ ...c, items: c.items.filter(i => i.label.toLowerCase().includes(search.toLowerCase())) })).filter(c => c.items.length > 0)
    : allCats;

  const go = (href) => {
    onClose();
    navigate(href);
    window.scrollTo(0, 0);
  };

  return (
    <ModalPortal>
    <div className="fixed inset-0 z-[100] flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" style={{ WebkitBackdropFilter: "blur(20px)" }} />

      {/* Modal Card */}
      <div
        className="relative z-10 w-full max-w-[440px] max-h-[88vh] flex flex-col bg-gradient-to-b from-[#1E1B17] to-[#141210] border border-ndfm-gold/20 rounded-t-[2rem] shadow-[0_-8px_40px_rgba(209,171,92,0.15)] overflow-hidden"
        onClick={e => e.stopPropagation()}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="shrink-0 px-5 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-serif font-black text-white text-[20px]">Explorar NDFM</h2>
              <p className="font-sans text-[10px] text-ndfm-gold/50">Todo al alcance de tu mano</p>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 active:text-white" style={{ minHeight: "unset", minWidth: "unset" }}>
              <X size={16} />
            </button>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar sección..."
              className="w-full bg-white/[0.07] border border-white/[0.1] rounded-xl pl-9 pr-4 py-2 text-white font-sans text-[12px] placeholder:text-white/25 outline-none focus:border-ndfm-gold/40"
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
          <div className="space-y-3">
            {filteredCats.map(cat => {
              const CatIcon = cat.icon;
              return (
                <div key={cat.title} className={`rounded-2xl overflow-hidden border ${cat.border} bg-gradient-to-br ${cat.gradient}`}>
                  {/* Category title */}
                  <div className="flex items-center gap-2.5 px-4 pt-3 pb-1.5">
                    <CatIcon size={14} className="text-white/70" />
                    <span className="font-sans text-[12px] font-bold text-white/90">{cat.title}</span>
                    {cat.leaderOnly && (
                      <span className="text-[8px] bg-ndfm-gold/25 text-ndfm-gold px-1.5 py-0.5 rounded-full font-bold font-sans">Líder</span>
                    )}
                  </div>

                  {/* Items grid — tight, thumb-friendly */}
                  <div className="grid grid-cols-4 gap-1.5 px-2.5 pb-3">
                    {cat.items.map(item => {
                      const Icon = item.icon;
                      const active = location.pathname === item.href;
                      return (
                        <button
                          key={item.href + item.label}
                          onClick={() => go(item.href)}
                          className="flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl active:scale-95 transition-transform"
                          style={{
                            background: active ? "rgba(209,171,92,0.2)" : "rgba(255,255,255,0.06)",
                            border: active ? "1px solid rgba(209,171,92,0.35)" : "1px solid rgba(255,255,255,0.05)",
                          }}
                        >
                          <Icon size={18} style={{ color: active ? "#D1AB5C" : "rgba(255,255,255,0.6)" }} />
                          <span
                            className="font-sans text-[9px] font-semibold text-center leading-tight"
                            style={{ color: active ? "#D1AB5C" : "rgba(255,255,255,0.6)" }}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}