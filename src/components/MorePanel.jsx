import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { visibleNavigation } from '@/components/navigation/navigationVisibility';
import { X, Search, BookOpen, Play, Calendar, Heart, MessageSquare, Download, Bell, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church, UsersRound, Zap, Users, Home, Map, Share2, Headphones, Bot, BarChart3, ShoppingBag, User, Settings, Shield, Baby, Music, Tv, Footprints } from "lucide-react";

const LEADER_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const MEMBER_CATEGORIES = [
  {
    title: "Mi Fe", icon: BookOpen, color: "amber",
    items: [
      { label: "Sagradas Escrituras", icon: BookOpen, href: "/biblia" },
      { label: "Devocionales", icon: BookOpen, href: "/devocionales" },
      { label: "Planes", icon: Map, href: "/planes-lectura" },
      { label: "Discipulado", icon: GraduationCap, href: "/clases-discipulado" },
      { label: "Rutas", icon: Map, href: "/rutas" },
      { label: "Retos", icon: Flame, href: "/retos" },
      { label: "Universidad", icon: GraduationCap, href: "/universidad" },
    ]
  },
  {
    title: "Mensajes & Media", icon: Mic, color: "sky",
    items: [
      { label: "Mensajes", icon: Mic, href: "/mensajes-hub" },
      { label: "Predicaciones", icon: Play, href: "/blog-predicaciones" },
      { label: "Audio", icon: Headphones, href: "/audio-sermones" },
      { label: "En Vivo", icon: Play, href: "/transmision" },
      { label: "Galería", icon: Award, href: "/galeria" },
    ]
  },
  {
    title: "Redes Apostólicas", icon: Church, color: "violet",
    items: [
      { label: "Red FCD", icon: Church, href: "/red-fcd" },
      { label: "Directorio FCD", icon: Users, href: "/directorio-fcd" },
      { label: "Red Ap. Despertar", icon: Church, href: "/red-ucdh" },
      { label: "Apóstoles", icon: Users, href: "/apostoles" },
    ]
  },
  {
    title: "Comunidad", icon: Users, color: "emerald",
    items: [
      { label: "Conectar", icon: Users, href: "/comunidad" },
      { label: "Noticias", icon: FileText, href: "/noticias" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
      { label: "Oración", icon: Heart, href: "/oracion" },
      { label: "Testimonios", icon: Award, href: "/testimonios" },
      { label: "Muro de Fe", icon: Flame, href: "/muro-de-fe" },
      { label: "Directorio", icon: Users, href: "/directorio" },
    ]
  },
  {
    title: "Ministerios", icon: Church, color: "rose",
    items: [
      { label: "Ministerios", icon: Church, href: "/ministerios-hub" },
      { label: "Voluntarios", icon: HandHeart, href: "/voluntarios" },
      { label: "Mentoría", icon: Users, href: "/mentoria" },
      { label: "Casas", icon: Home, href: "/casas-de-vida" },
      { label: "Talentos", icon: Zap, href: "/directorio-talentos" },
    ]
  },
  {
    title: "Dar & Tienda", icon: HandHeart, color: "amber",
    items: [
      { label: "Sembrar", icon: HandHeart, href: "/donaciones" },
      { label: "Awaken Collective Store", icon: ShoppingBag, href: "/sanctuary" },
      { label: "Tienda FCD", icon: ShoppingBag, href: "/tienda-fcd" },
    ]
  },
  {
    title: "Herramientas", icon: ClipboardList, color: "indigo",
    items: [
      { label: "Eventos", icon: Calendar, href: "/categorias-eventos" },
      { label: "Calendario", icon: Calendar, href: "/calendario" },
      { label: "Notas", icon: BookOpen, href: "/notas" },
      { label: "Descargas", icon: Download, href: "/descargas" },
      { label: "Encuestas", icon: ClipboardList, href: "/encuestas" },
      { label: "Formularios", icon: FileText, href: "/formularios" },
      { label: "Biblioteca", icon: BookOpen, href: "/biblioteca" },
      { label: "Compartidos", icon: Share2, href: "/shared-data" },
      { label: "Alertas", icon: Bell, href: "/notificaciones" },
      { label: "Perfil", icon: User, href: "/perfil" },
      { label: "Asistente IA", icon: Bot, href: "/asistente-ia" },
    ]
  },
];

const LEADER_CATEGORIES = [
  {
    title: "Liderazgo", icon: Shield, color: "amber", leaderOnly: true,
    items: [
      { label: "Dashboard", icon: BarChart3, href: "/leaders-dashboard" },
      { label: "Lumina", icon: Zap, href: "/lumina" },
      { label: "Hub Líderes", icon: Shield, href: "/leaders-hub" },
      { label: "Tareas", icon: ClipboardList, href: "/tareas" },
      { label: "Personas CRM", icon: Users, href: "/people-crm" },
      { label: "Chat Pastoral", icon: MessageSquare, href: "/chat-pastoral" },
      { label: "Equipo", icon: UsersRound, href: "/equipo-ministerial" },
      { label: "Panel Vol.", icon: ClipboardList, href: "/panel-voluntarios" },
      { label: "Guardería", icon: Baby, href: "/guarderia" },
    ]
  },
  {
    title: "Celebración", icon: Music, color: "violet", leaderOnly: true,
    items: [
      { label: "Planificador", icon: Music, href: "/service-planner" },
      { label: "A/V Team", icon: Tv, href: "/av-team" },
      { label: "Producción", icon: Tv, href: "/production-team" },
      { label: "Floor Mgr", icon: Footprints, href: "/floor-managers" },
    ]
  },
  {
    title: "Administración", icon: Settings, color: "rose", leaderOnly: true,
    items: [
      { label: "Centro Admin", icon: Settings, href: "/admin/centro" },
      { label: "Reportes", icon: BarChart3, href: "/admin/reportes" },
      { label: "Pastoral", icon: Heart, href: "/admin/pastoral" },
      { label: "Análisis", icon: BarChart3, href: "/admin/analisis" },
      { label: "Crecimiento", icon: Flame, href: "/admin/crecimiento" },
      { label: "Admin Tienda", icon: ShoppingBag, href: "/admin/tienda" },
      { label: "Multi-Campus", icon: Church, href: "/campus" },
    ]
  },
];

const COLOR_MAP = {
  amber: { bg: "rgba(234,179,8,0.06)", border: "rgba(234,179,8,0.12)", text: "rgb(234,179,8)", iconBg: "rgba(234,179,8,0.12)" },
  sky: { bg: "rgba(14,165,233,0.06)", border: "rgba(14,165,233,0.12)", text: "rgb(56,189,248)", iconBg: "rgba(14,165,233,0.12)" },
  violet: { bg: "rgba(139,92,246,0.06)", border: "rgba(139,92,246,0.12)", text: "rgb(167,139,250)", iconBg: "rgba(139,92,246,0.12)" },
  emerald: { bg: "rgba(16,185,129,0.06)", border: "rgba(16,185,129,0.12)", text: "rgb(52,211,153)", iconBg: "rgba(16,185,129,0.12)" },
  rose: { bg: "rgba(244,63,94,0.06)", border: "rgba(244,63,94,0.12)", text: "rgb(251,113,133)", iconBg: "rgba(244,63,94,0.12)" },
  indigo: { bg: "rgba(99,102,241,0.06)", border: "rgba(99,102,241,0.12)", text: "rgb(129,140,248)", iconBg: "rgba(99,102,241,0.12)" },
};

export default function MorePanel({ onClose, onOpenSearch }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const userRole = user?.role || "user";
  const isLeader = LEADER_ROLES.includes(userRole);

  const allCategories = visibleNavigation(isLeader ? [...MEMBER_CATEGORIES, ...LEADER_CATEGORIES] : MEMBER_CATEGORIES);

  const go = (href) => {
    onClose();
    navigate(href);
    window.scrollTo(0, 0);
  };

  return (
    <div className="lg:hidden fixed inset-0 z-[55] flex flex-col" style={{ touchAction: "none" }}>
      <div className="absolute inset-0 bg-black/92 backdrop-blur-xl" style={{ WebkitBackdropFilter: "blur(30px)" }} />

      {/* Header */}
      <div className="relative z-10 shrink-0 px-5 pb-3" style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif font-black text-white text-[26px]">Explorar NDFM</h2>
          <div className="flex gap-2">
            {onOpenSearch && (
              <button onClick={() => { onClose(); onOpenSearch(); }} className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center text-white/50 active:text-ndfm-gold">
                <Search size={17} />
              </button>
            )}
            <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center text-white/50 active:text-white">
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Quick Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {[
            { label: "📖 Biblia", href: "/biblia" },
            { label: "🔥 Retos", href: "/retos" },
            { label: "🙏 Oración", href: "/oracion" },
            { label: "🏠 Awaken", href: "/red-ucdh" },
          ].map(q => (
            <button key={q.href} onClick={() => go(q.href)} className="shrink-0 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/[0.08] font-sans text-[11px] font-semibold text-white/60 active:bg-ndfm-gold/15 active:text-ndfm-gold active:border-ndfm-gold/25 transition-colors">
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Grid */}
      <div className="relative flex-1 overflow-y-auto overscroll-contain px-4 pb-24" onTouchMove={e => e.stopPropagation()}>
        <div className="space-y-5 pt-2">
          {allCategories.map(cat => {
            const CatIcon = cat.icon;
            const c = COLOR_MAP[cat.color] || COLOR_MAP.amber;

            return (
              <div key={cat.title}>
                <div className="flex items-center gap-2 mb-2.5 px-1">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: c.iconBg }}>
                    <CatIcon size={12} style={{ color: c.text }} />
                  </div>
                  <span className="font-sans text-[10px] font-bold tracking-[2px] uppercase" style={{ color: c.text }}>
                    {cat.title}
                  </span>
                  {cat.leaderOnly && (
                    <span className="text-[8px] bg-ndfm-gold/15 text-ndfm-gold px-1.5 py-0.5 rounded-full font-bold font-sans">Líder</span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {cat.items.map(item => {
                    const Icon = item.icon;
                    const active = location.pathname === item.href;
                    return (
                      <button
                        key={item.href + item.label}
                        onClick={() => go(item.href)}
                        className="flex flex-col items-center gap-1 py-3 px-1 rounded-xl transition-all active:scale-95"
                        style={{
                          background: active ? "rgba(209,171,92,0.1)" : c.bg,
                          border: `1px solid ${active ? "rgba(209,171,92,0.25)" : c.border}`,
                          WebkitTapHighlightColor: "transparent",
                        }}
                      >
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: active ? "rgba(209,171,92,0.15)" : "rgba(255,255,255,0.04)" }}>
                          <Icon size={15} style={{ color: active ? "#D1AB5C" : c.text }} />
                        </div>
                        <span className="font-sans text-[10px] font-semibold text-center leading-tight" style={{ color: active ? "#D1AB5C" : "rgba(255,255,255,0.55)" }}>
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

      {/* Close */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center bg-gradient-to-t from-black via-black/90 to-transparent pt-6" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 14px)" }}>
        <button onClick={onClose} className="px-12 py-3 rounded-full bg-white/8 border border-white/10 text-white font-sans text-[13px] font-bold active:bg-white/15 transition-all">
          Cerrar
        </button>
      </div>
    </div>
  );
}