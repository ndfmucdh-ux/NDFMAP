import { X, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { nativeHaptics } from "@/lib/native";

const CRECER_ITEMS = [
  { tag: "DEVOCIONAL", label: "Devocionales", sub: "Reflexión diaria", href: "/devocionales", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=200&q=60" },
  { tag: "BIBLIA", label: "Biblia Interactiva", sub: "Estudio profundo", href: "/biblia", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=200&q=60" },
  { tag: "BIBLIA", label: "Planes de Lectura", sub: "Lee la Biblia con propósito", href: "/planes-lectura", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=200&q=60" },
  { tag: "CLASES", label: "Clases de Discipulado", sub: "Lecciones interactivas", href: "/clases-discipulado", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=200&q=60" },
  { tag: "RUTAS", label: "Rutas de Aprendizaje", sub: "Aprendizaje paso a paso", href: "/rutas", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=200&q=60" },
  { tag: "RETOS", label: "Retos Espirituales", sub: "Desafíos semanales", href: "/retos", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "MENTORÍA", label: "Mentoría", sub: "Mentoría 1-a-1", href: "/mentoria", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "UNIVERSIDAD", label: "Universidad: Dimensiones", sub: "Escuela Dimensiones", href: "/universidad", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=200&q=60" },
  { tag: "NOTAS", label: "Notas Espirituales", sub: "Lo que Dios te habla", href: "/notas", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=200&q=60" },
];

const CONECTAR_ITEMS = [
  { tag: "EVENTOS", label: "Calendario", sub: "Próximos eventos", href: "/calendario", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=200&q=60" },
  { tag: "EVENTOS", label: "Categorías de Eventos", sub: "Explora por tipo", href: "/categorias-eventos", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=200&q=60" },
  { tag: "ORACIÓN", label: "Muro de Oración", sub: "Oremos juntos", href: "/oracion", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=200&q=60" },
  { tag: "ORACIÓN", label: "Canal de Oración", sub: "Tiempo real", href: "/canal-oracion", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=200&q=60" },
  { tag: "COMUNIDAD", label: "Noticias", sub: "Últimas novedades", href: "/noticias", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "COMUNIDAD", label: "Chat Comunitario", sub: "Conversación abierta", href: "/chat", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "COMUNIDAD", label: "Testimonios", sub: "Historias de fe", href: "/testimonios", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "COMUNIDAD", label: "Directorio", sub: "Conecta con la familia", href: "/directorio", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "MINISTERIOS", label: "Hub de Ministerios", sub: "Encuentra tu lugar", href: "/ministerios-hub", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "MINISTERIOS", label: "Voluntarios", sub: "Sirve con pasión", href: "/voluntarios", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" },
  { tag: "DAR", label: "Sembrar", sub: "Diezmos y ofrendas", href: "/donaciones", image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=200&q=60" },
];

const TAG_COLORS = {
  DEVOCIONAL: "bg-amber-500/80",
  BIBLIA: "bg-sky-500/80",
  CLASES: "bg-violet-500/80",
  RUTAS: "bg-emerald-500/80",
  RETOS: "bg-rose-500/80",
  MENTORÍA: "bg-purple-500/80",
  UNIVERSIDAD: "bg-indigo-500/80",
  NOTAS: "bg-teal-500/80",
  ORACIÓN: "bg-amber-500/80",
  COMUNIDAD: "bg-sky-500/80",
  MINISTERIOS: "bg-emerald-500/80",
  EVENTOS: "bg-rose-500/80",
  DAR: "bg-ndfm-gold/80",
};

export default function MobileTabSheet({ type, onClose }) {
  const navigate = useNavigate();
  const items = type === "crecer" ? CRECER_ITEMS : CONECTAR_ITEMS;
  const title = type === "crecer" ? "CRECER" : "CONECTAR";

  const handleNav = (href) => {
    nativeHaptics.impact("Light");
    onClose();
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-[2rem] bg-[#1C1916] border-t border-ndfm-gold/20 animate-[fadeIn_0.15s_ease-out]"
        onClick={(e) => e.stopPropagation()}
        style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom))" }}
      >
        {/* Hero */}
        <div className="relative h-[120px] overflow-hidden rounded-t-[2rem]">
          <img
            src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60"
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.4) saturate(1.3)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1916] via-transparent to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-ndfm-gold/80 text-ndfm-dark font-sans font-bold text-[12px] px-4 py-2 rounded-full"
          >
            Cerrar
          </button>
          <div className="absolute bottom-4 left-5">
            <p className="font-sans text-[9px] font-bold text-ndfm-gold/60 tracking-[3px] mb-1">
              ── EXPLORAR
            </p>
            <h2 className="font-serif font-black text-white text-[28px]">{title}</h2>
          </div>
        </div>

        {/* Items */}
        <div className="px-4 pt-3 space-y-2">
          {items.map((item) => (
            <button
              key={item.href}
              onClick={() => handleNav(item.href)}
              className="w-full flex items-center gap-3.5 p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] hover:border-ndfm-gold/20 active:scale-[0.98] transition-all"
            >
              <img
                src={item.image}
                alt=""
                className="w-12 h-12 rounded-xl object-cover shrink-0"
                style={{ filter: "brightness(0.8) saturate(1.2)" }}
              />
              <div className="flex-1 text-left min-w-0">
                <span
                  className={`inline-block font-sans text-[8px] font-black tracking-[1.5px] text-white px-2 py-0.5 rounded mb-1 ${TAG_COLORS[item.tag] || "bg-white/20"}`}
                >
                  {item.tag}
                </span>
                <p className="font-serif font-bold text-white text-[15px] leading-tight">
                  {item.label}
                </p>
                <p className="font-sans text-[11px] text-white/40">{item.sub}</p>
              </div>
              <ChevronRight size={16} className="text-white/20 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}