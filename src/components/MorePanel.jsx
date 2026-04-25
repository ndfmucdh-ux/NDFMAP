import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { X, Search, BookOpen, Play, Calendar, Heart, MessageSquare, Download, Bell, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church, UsersRound, Zap, Users, Home, Map, Share2, Headphones, Bot, BarChart3, ShoppingBag, User, Settings, Shield, Baby, Music, Tv, Footprints, ScanLine } from "lucide-react";
import AnimatedIcon from "./AnimatedIcon";

const LEADER_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const HERO = {
  title: "Explorar NDFM",
  subtitle: "Todo lo que necesitas para crecer en fe y comunidad",
  image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=80",
};

/* ═══ MEMBER-FACING CATEGORIES ═══ */
const MEMBER_CATEGORIES = [
  {
    title: "Mi Fe",
    icon: BookOpen,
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
    items: [
      { label: "Red Ap. FCD", icon: Church, href: "/red-fcd" },
      { label: "Directorio FCD", icon: Users, href: "/directorio-fcd" },
      { label: "Mensajes FCD", icon: Mic, href: "/sermones-fcd" },
      { label: "Multi-Site FCD", icon: Map, href: "/multi-site-fcd" },
      { label: "Red Ap. UCDH", icon: Church, href: "/red-ucdh" },
      { label: "Mensajes UCDH", icon: Mic, href: "/sermones-ucdh" },
      { label: "Multi-Site UCDH", icon: Map, href: "/multi-site-ucdh" },
      { label: "Apóstoles", icon: Users, href: "/apostoles" },
    ]
  },
  {
    title: "Comunidad",
    icon: Users,
    items: [
      { label: "Noticias", icon: FileText, href: "/noticias" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
      { label: "Oración", icon: Heart, href: "/oracion" },
      { label: "Círculos", icon: Heart, href: "/circulos-oracion" },
      { label: "Testimonios", icon: Award, href: "/testimonios" },
      { label: "Muro de Fe", icon: Flame, href: "/muro-de-fe" },
      { label: "Directorio", icon: Users, href: "/directorio" },
    ]
  },
  {
    title: "Ministerios",
    icon: Church,
    items: [
      { label: "Ministerios", icon: Church, href: "/ministerios-hub" },
      { label: "Voluntarios", icon: HandHeart, href: "/voluntarios" },
      { label: "Mentoría", icon: Users, href: "/mentoria" },
      { label: "Casas", icon: Home, href: "/casas-de-vida" },
      { label: "Talentos", icon: Zap, href: "/directorio-talentos" },
    ]
  },
  {
    title: "Dar & Tienda",
    icon: HandHeart,
    items: [
      { label: "Sembrar", icon: HandHeart, href: "/donaciones" },
      { label: "Tienda", icon: ShoppingBag, href: "/sanctuary" },
    ]
  },
  {
    title: "Herramientas",
    icon: ClipboardList,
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

/* ═══ LEADER-ONLY CATEGORIES ═══ */
const LEADER_CATEGORIES = [
  {
    title: "Liderazgo",
    icon: Shield,
    leaderOnly: true,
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
    title: "Celebración",
    icon: Music,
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
    leaderOnly: true,
    items: [
      { label: "Centro Admin", icon: Settings, href: "/admin/centro" },
      { label: "Reportes", icon: BarChart3, href: "/admin/reportes" },
      { label: "Pastoral", icon: Heart, href: "/admin/pastoral" },
      { label: "Análisis", icon: BarChart3, href: "/admin/analisis" },
      { label: "Crecimiento", icon: Flame, href: "/admin/crecimiento" },
      { label: "Admin Tienda", icon: ShoppingBag, href: "/admin/tienda" },
      { label: "Planificador", icon: Calendar, href: "/admin/planificador" },
      { label: "Multi-Campus", icon: Church, href: "/campus" },
      { label: "Campus Rep.", icon: BarChart3, href: "/admin/campus-reportes" },
    ]
  },
];

export default function MorePanel({ onClose, onOpenSearch }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const userRole = user?.role || "user";
  const isLeader = LEADER_ROLES.includes(userRole);

  const allCategories = isLeader
    ? [...MEMBER_CATEGORIES, ...LEADER_CATEGORIES]
    : MEMBER_CATEGORIES;

  const go = (href) => {
    onClose();
    navigate(href);
    window.scrollTo(0, 0);
  };

  return (
    <div
      className="lg:hidden fixed inset-0 z-[55] flex flex-col"
      style={{ touchAction: "none" }}
    >
      {/* Solid background */}
      <div className="absolute inset-0 bg-[#0A0A0C]" />

      {/* Hero Header */}
      <div className="relative shrink-0 overflow-hidden">
        <img
          src={HERO.image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "brightness(0.2) saturate(0.5)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#0A0A0C]" />
        <div className="relative z-10 px-5 pb-5" style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-serif font-black text-white text-[28px] leading-none">{HERO.title}</h2>
              <p className="font-sans text-[12px] text-white/40 mt-1.5 max-w-[260px]">{HERO.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { onClose(); onOpenSearch(); }}
                className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/70 active:text-ndfm-gold"
              >
                <Search size={18} />
              </button>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/70 active:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Quick Access Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {[
              { label: "📖 Biblia", href: "/biblia" },
              { label: "🔥 Retos", href: "/retos" },
              { label: "🙏 Oración", href: "/oracion" },
              { label: "⛪ Red FCD", href: "/red-fcd" },
              { label: "🏠 Red UCDH", href: "/red-ucdh" },
            ].map((q) => (
              <button
                key={q.href}
                onClick={() => go(q.href)}
                className="shrink-0 px-4 py-2 rounded-full bg-white/8 border border-white/10 font-sans text-[12px] font-semibold text-white/70 active:bg-ndfm-gold/20 active:text-ndfm-gold active:border-ndfm-gold/30 transition-colors"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable Categories */}
      <div
        className="relative flex-1 overflow-y-auto overscroll-contain px-4 pb-24"
        onTouchMove={(e) => e.stopPropagation()}
      >
        <div className="space-y-6 pt-3">
          {allCategories.map((cat) => {
            const CatIcon = cat.icon;

            return (
              <div key={cat.title}>
                <div className="flex items-center gap-2.5 mb-3 px-1">
                  <AnimatedIcon
                    icon={CatIcon}
                    size={14}
                    containerSize="w-7 h-7"
                    rounded="rounded-lg"
                    gradient={cat.leaderOnly ? "from-amber-500/20 to-orange-500/10" : "gold"}
                    animate={true}
                    border={false}
                  />
                  <h3 className="font-sans text-[11px] font-bold tracking-widest uppercase" style={{ color: cat.leaderOnly ? "rgba(245,200,100,0.6)" : "rgba(255,255,255,0.4)" }}>
                    {cat.title}
                    {cat.leaderOnly && <span className="ml-2 text-[8px] bg-ndfm-gold/20 text-ndfm-gold px-1.5 py-0.5 rounded-full font-bold tracking-normal normal-case">Líder</span>}
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {cat.items.map((item, itemIdx) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.href;
                    const ITEM_COLORS = ["from-amber-500/8 to-yellow-500/3 border-amber-500/12", "from-sky-500/8 to-blue-500/3 border-sky-500/12", "from-violet-500/8 to-purple-500/3 border-violet-500/12", "from-emerald-500/8 to-teal-500/3 border-emerald-500/12", "from-rose-500/8 to-pink-500/3 border-rose-500/12", "from-indigo-500/8 to-blue-500/3 border-indigo-500/12"];
                    const ITEM_TEXT = ["text-amber-400", "text-sky-400", "text-violet-400", "text-emerald-400", "text-rose-400", "text-indigo-400"];
                    const ic = itemIdx % ITEM_COLORS.length;
                    return (
                      <button
                        key={item.href + item.label}
                        onClick={() => go(item.href)}
                        className={`flex flex-col items-center gap-1.5 py-3.5 px-2 rounded-2xl border transition-all ${
                          active
                            ? "bg-ndfm-gold/10 border-ndfm-gold/25"
                            : `bg-gradient-to-br ${ITEM_COLORS[ic]} active:bg-white/[0.08]`
                        }`}
                        style={{ WebkitTapHighlightColor: "transparent" }}
                      >
                        <AnimatedIcon
                          icon={Icon}
                          size={18}
                          containerSize="w-10 h-10"
                          gradient={active ? "gold" : "from-white/[0.06] to-white/[0.03]"}
                          iconClassName={active ? "text-ndfm-gold" : ITEM_TEXT[ic]}
                          animate={active}
                          border={false}
                        />
                        <span
                          className={`font-sans text-[11px] font-semibold text-center leading-tight ${
                            active ? "text-ndfm-gold" : "text-white/55"
                          }`}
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

      {/* Bottom close bar */}
      <div
        className="absolute bottom-0 left-0 right-0 flex justify-center bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/90 to-transparent pt-6"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 14px)" }}
      >
        <button
          onClick={onClose}
          className="px-12 py-3 rounded-full bg-white/8 border border-white/12 text-white font-sans text-[13px] font-bold active:bg-white/15 transition-all backdrop-blur-xl"
          style={{ WebkitTapHighlightColor: "transparent" }}
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}