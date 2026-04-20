import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { X, Search, BookOpen, Play, Calendar, Heart, MessageSquare, Download, Bell, Flame, ClipboardList, FileText, GraduationCap, HandHeart, Award, Mic, Church, UsersRound, Zap, Users, Home, Map, Share2, Headphones, Bot, BarChart3 } from "lucide-react";
import AnimatedIcon from "./AnimatedIcon";

const LEADER_ROLES = ["admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const HERO = {
  title: "Explorar NDFM",
  subtitle: "Todo lo que necesitas para crecer en fe y comunidad",
  image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=80",
};

const CATEGORIES = [
  {
    title: "Mensajes & Media",
    icon: Mic,
    items: [
      { label: "Mensajes", icon: Mic, href: "/mensajes-hub" },
      { label: "Predicaciones", icon: Play, href: "/blog-predicaciones" },
      { label: "Audio & Podcasts", icon: Headphones, href: "/audio-sermones" },
      { label: "En Vivo", icon: Play, href: "/transmision" },
      { label: "Galería", icon: Award, href: "/galeria" },
    ]
  },
  {
    title: "Crecimiento Espiritual",
    icon: Flame,
    items: [
      { label: "Devocionales", icon: BookOpen, href: "/devocionales" },
      { label: "Planes de Lectura", icon: BookOpen, href: "/planes-lectura" },
      { label: "Discipulado", icon: GraduationCap, href: "/clases-discipulado" },
      { label: "Rutas", icon: Map, href: "/rutas" },
      { label: "Retos", icon: Flame, href: "/retos" },
      { label: "Mentoría", icon: Users, href: "/mentoria" },
      { label: "Suscripciones", icon: Heart, href: "/suscripciones" },
    ]
  },
  {
    title: "Ministerios",
    icon: Church,
    items: [
      { label: "Ministerios", icon: Church, href: "/ministerios-hub" },
      { label: "Equipo", icon: UsersRound, href: "/equipo-ministerial" },
      { label: "Voluntarios", icon: HandHeart, href: "/voluntarios" },
      { label: "Panel Vol.", icon: ClipboardList, href: "/panel-voluntarios" },
      { label: "Talentos", icon: Zap, href: "/directorio-talentos" },
      { label: "Casas", icon: Home, href: "/casas-de-vida" },
    ]
  },
  {
    title: "Comunidad",
    icon: Users,
    items: [
      { label: "Noticias", icon: FileText, href: "/noticias" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
      { label: "Chat Pastoral", icon: MessageSquare, href: "/chat-pastoral" },
      { label: "Directorio", icon: Users, href: "/directorio" },
      { label: "Muro de Fe", icon: Flame, href: "/muro-de-fe" },
      { label: "Testimonios", icon: Award, href: "/testimonios" },
    ]
  },
  {
    title: "Oración & Fe",
    icon: Heart,
    items: [
      { label: "Oración", icon: Heart, href: "/oracion" },
      { label: "Círculos", icon: Heart, href: "/circulos-oracion" },
      { label: "Canal", icon: Heart, href: "/canal-oracion" },
      { label: "Semillas", icon: HandHeart, href: "/donaciones" },
    ]
  },
  {
    title: "Herramientas",
    icon: ClipboardList,
    items: [
      { label: "Eventos", icon: Calendar, href: "/categorias-eventos" },
      { label: "Calendario", icon: Calendar, href: "/calendario" },
      { label: "Celebración", icon: ClipboardList, href: "/service-planner", leaderOnly: true },
      { label: "Encuestas", icon: ClipboardList, href: "/encuestas" },
      { label: "Formularios", icon: FileText, href: "/formularios" },
      { label: "Descargas", icon: Download, href: "/descargas" },
      { label: "Mis Descargas", icon: Download, href: "/mis-descargas" },
      { label: "Notas", icon: BookOpen, href: "/notas" },
      { label: "Alertas", icon: Bell, href: "/notificaciones" },
      { label: "Check-In", icon: Users, href: "/checkin" },
      { label: "Asistencia", icon: ClipboardList, href: "/asistencia" },
      { label: "Biblioteca", icon: BookOpen, href: "/biblioteca" },
      { label: "Compartidos", icon: Share2, href: "/shared-data" },
      { label: "Tareas", icon: ClipboardList, href: "/tareas" },
      { label: "Asistente IA", icon: Bot, href: "/asistente-ia" },
      { label: "Dashboard", icon: BarChart3, href: "/", leaderOnly: true },
    ]
  },
];

export default function MorePanel({ onClose, onOpenSearch }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const userRole = user?.role || "user";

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
      {/* Solid background — no bleed-through */}
      <div className="absolute inset-0 bg-[#0A0A0C]" />

      {/* Hero Header — NOT scrollable */}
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
              { label: "🔥 Retos", href: "/retos" },
              { label: "📖 Devocionales", href: "/devocionales" },
              { label: "🎯 Rutas de Fe", href: "/rutas" },
              { label: "🙏 Oración", href: "/oracion" },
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

      {/* Scrollable Categories — isolated scroll */}
      <div
        className="relative flex-1 overflow-y-auto overscroll-contain px-4 pb-24"
        onTouchMove={(e) => e.stopPropagation()}
      >
        <div className="space-y-6 pt-3">
          {CATEGORIES.map((cat) => {
            const filteredItems = cat.items.filter(
              (item) => !item.leaderOnly || LEADER_ROLES.includes(userRole)
            );
            if (filteredItems.length === 0) return null;
            const CatIcon = cat.icon;

            return (
              <div key={cat.title}>
                <div className="flex items-center gap-2.5 mb-3 px-1">
                  <AnimatedIcon
                    icon={CatIcon}
                    size={14}
                    containerSize="w-7 h-7"
                    rounded="rounded-lg"
                    gradient="gold"
                    animate={true}
                    border={false}
                  />
                  <h3 className="font-sans text-[11px] font-bold text-white/40 tracking-widest uppercase">
                    {cat.title}
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {filteredItems.map((item, itemIdx) => {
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