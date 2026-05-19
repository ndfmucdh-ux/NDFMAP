import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { X, Search, BookOpen, Play, Calendar, Heart, MessageSquare, Download, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church, UsersRound, Zap, Users, Home, Map, Share2, Headphones, Bot, BarChart3, ShoppingBag, Settings, Shield, Baby, Music, Tv, Footprints } from "lucide-react";

const LEADER_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const MEMBER_CATEGORIES = [
  {
    title: "Mi Fe",
    icon: BookOpen,
    thumbnail: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60",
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
    thumbnail: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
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
    thumbnail: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    items: [
      { label: "Red FCD", icon: Church, href: "/red-fcd" },
      { label: "Directorio FCD", icon: Users, href: "/directorio-fcd" },
      { label: "Red UCDH", icon: Church, href: "/red-ucdh" },
      { label: "Apóstoles", icon: Users, href: "/apostoles" },
    ]
  },
  {
    title: "Comunidad",
    icon: Users,
    thumbnail: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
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
    thumbnail: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=60",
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
    thumbnail: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=60",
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
    thumbnail: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400&q=60",
    items: [
      { label: "Sembrar", icon: HandHeart, href: "/donaciones" },
      { label: "Tienda UCDH", icon: ShoppingBag, href: "/sanctuary" },
      { label: "Tienda FCD", icon: ShoppingBag, href: "/tienda-fcd" },
    ]
  },
];

const LEADER_CATEGORIES = [
  {
    title: "Liderazgo",
    icon: Shield,
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60",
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
    thumbnail: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60",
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
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=60",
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

  const allCats = isLeader ? [...MEMBER_CATEGORIES, ...LEADER_CATEGORIES] : MEMBER_CATEGORIES;

  const filteredCats = search.length >= 2
    ? allCats.map(c => ({ ...c, items: c.items.filter(i => i.label.toLowerCase().includes(search.toLowerCase())) })).filter(c => c.items.length > 0)
    : allCats;

  const go = (href) => {
    onClose();
    navigate(href);
    window.scrollTo(0, 0);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ touchAction: "none" }}>
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" style={{ WebkitBackdropFilter: "blur(30px)" }} onClick={onClose} />

      <div className="relative z-10 flex flex-col h-full max-h-full">
        {/* Header */}
        <div className="shrink-0 px-5 pt-4 pb-3" style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-serif font-black text-white text-[22px]">Explorar NDFM</h2>
              <p className="font-sans text-[11px] text-white/30">Tu iglesia, al alcance de tu mano</p>
            </div>
            <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/60 active:text-white">
              <X size={18} />
            </button>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar sección..."
              className="w-full bg-white/[0.06] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-white font-sans text-[13px] placeholder:text-white/25 outline-none focus:border-ndfm-gold/30"
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-24" onTouchMove={e => e.stopPropagation()}>
          <div className="space-y-5 pt-2">
            {filteredCats.map(cat => {
              const CatIcon = cat.icon;
              return (
                <div key={cat.title} className="rounded-2xl overflow-hidden border border-white/[0.08] bg-white/[0.02]">
                  {/* Category header with thumbnail */}
                  <div className="relative h-[72px] overflow-hidden">
                    <img
                      src={cat.thumbnail}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ filter: "brightness(0.35) saturate(1.3)" }}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
                    <div className="relative z-10 flex items-center h-full px-4 gap-3">
                      <div className="w-9 h-9 rounded-xl bg-ndfm-gold/20 backdrop-blur-sm border border-ndfm-gold/25 flex items-center justify-center">
                        <CatIcon size={16} className="text-ndfm-gold" />
                      </div>
                      <div>
                        <span className="font-sans text-[13px] font-bold text-white">
                          {cat.title}
                        </span>
                        {cat.leaderOnly && (
                          <span className="ml-2 text-[8px] bg-ndfm-gold/20 text-ndfm-gold px-1.5 py-0.5 rounded-full font-bold font-sans">Líder</span>
                        )}
                        <p className="font-sans text-[9px] text-white/35">{cat.items.length} secciones</p>
                      </div>
                    </div>
                  </div>

                  {/* Items grid */}
                  <div className="grid grid-cols-3 gap-px bg-white/[0.04] p-2">
                    {cat.items.map(item => {
                      const Icon = item.icon;
                      const active = location.pathname === item.href;
                      return (
                        <button
                          key={item.href + item.label}
                          onClick={() => go(item.href)}
                          className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl transition-all active:scale-95"
                          style={{
                            background: active ? "rgba(209,171,92,0.12)" : "transparent",
                          }}
                        >
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{
                              background: active ? "rgba(209,171,92,0.2)" : "rgba(255,255,255,0.05)",
                              border: active ? "1px solid rgba(209,171,92,0.3)" : "1px solid rgba(255,255,255,0.06)",
                            }}
                          >
                            <Icon size={17} style={{ color: active ? "#D1AB5C" : "rgba(255,255,255,0.5)" }} />
                          </div>
                          <span
                            className="font-sans text-[10px] font-semibold text-center leading-tight"
                            style={{ color: active ? "#D1AB5C" : "rgba(255,255,255,0.55)" }}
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

        {/* Close bar */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-center bg-gradient-to-t from-black via-black/90 to-transparent pt-6" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 14px)" }}>
          <button onClick={onClose} className="px-12 py-3 rounded-full bg-white/8 border border-white/10 text-white font-sans text-[13px] font-bold active:bg-white/15 transition-all">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}