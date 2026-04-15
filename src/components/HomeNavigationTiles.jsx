import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, ChevronDown, Play, Calendar, Heart, BookOpen, StickyNote, Sparkles, DollarSign, MessageCircle } from "lucide-react";

const TILES = [
  { label: "Media", href: "/mensajes-hub", icon: Play,
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    items: [
      { label: "Predicaciones", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Predicadores", href: "/predicadores" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },
  { label: "Eventos", href: "/calendario", icon: Calendar,
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=60",
    items: [
      { label: "Calendario", href: "/calendario" },
      { label: "Registro de Eventos", href: "/registro-eventos" },
    ],
  },
  { label: "Ministerios", href: "/ministerios-hub", icon: Heart,
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=800&q=60",
    items: [
      { label: "SuperKids", href: "/superkids" },
      { label: "YouthVerse", href: "/youthverse" },
      { label: "Hijas del Rey", href: "/hijas-del-rey" },
      { label: "Matrimonios", href: "/matrimonios" },
      { label: "Casas de Vida", href: "/casas-de-vida" },
      { label: "Voluntarios", href: "/voluntarios" },
    ],
  },
  { label: "Devocional", href: "/devocionales", icon: BookOpen,
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
    items: [
      { label: "Devocionales", href: "/devocionales" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Discipulado", href: "/clases-discipulado" },
    ],
  },
  { label: "Notas", href: "/notas", icon: StickyNote,
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=60",
  },
  { label: "Próximos Pasos", href: "/primeros-pasos-hub", icon: Sparkles,
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=60",
    items: [
      { label: "Onboarding", href: "/onboarding" },
      { label: "Nuevos Creyentes", href: "/nuevos-creyentes" },
      { label: "Mentoría", href: "/mentoria" },
    ],
  },
  { label: "Sembrar", href: "/donaciones", icon: DollarSign,
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&q=60",
  },
  { label: "Chat", href: "/chat", icon: MessageCircle,
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=60",
    items: [
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Muro de Fe", href: "/muro-de-fe" },
      { label: "Testimonios", href: "/testimonios" },
    ],
  },
];

function TileItem({ tile, isOpen, onToggle, onNavigate }) {
  const hasItems = tile.items && tile.items.length > 0;
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);
  const TileIcon = tile.icon;

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isOpen ? contentRef.current.scrollHeight : 0);
    }
  }, [isOpen]);

  return (
    <div>
      {/* Main pill tile with background image + gold border */}
      <button
        onClick={() => hasItems ? onToggle() : onNavigate(tile.href)}
        className="w-full relative overflow-hidden rounded-full h-[60px] lg:h-[56px] group active:scale-[0.98]"
        style={{
          WebkitTapHighlightColor: 'transparent',
          transition: 'transform 0.12s ease',
          border: '1px solid rgba(209,171,92,0.25)',
        }}
      >
        {/* Background image */}
        <img
          src={tile.image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: 'brightness(0.3)',
            transition: 'filter 0.3s ease, transform 0.5s ease',
          }}
          loading="lazy"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/10" />

        {/* Content — icon LEFT of label */}
        <div className="relative z-10 flex items-center h-full px-5 gap-3">
          {/* Icon on the left with subtle gold glow */}
          {TileIcon && (
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-full" style={{
                background: 'radial-gradient(circle, rgba(209,171,92,0.25) 0%, transparent 70%)',
                transform: 'scale(2)',
                animation: 'pulse 3s ease-in-out infinite',
              }} />
              <TileIcon size={18} className="relative text-ndfm-gold drop-shadow-sm" strokeWidth={1.8} />
            </div>
          )}

          <span className="font-sans font-semibold text-white text-[15px] tracking-wide flex-1 text-left drop-shadow-sm">
            {tile.label}
          </span>

          {hasItems ? (
            <ChevronDown
              size={14}
              className="text-white/40 shrink-0"
              style={{
                transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1), color 0.2s',
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
                color: isOpen ? 'rgba(209,171,92,0.7)' : undefined,
              }}
            />
          ) : (
            <ChevronRight size={14} className="text-white/25 shrink-0" />
          )}
        </div>
      </button>

      {/* Animated dropdown — clean, premium list */}
      {hasItems && (
        <div
          ref={contentRef}
          className="overflow-hidden"
          style={{
            height,
            opacity: isOpen ? 1 : 0,
            transition: 'height 0.32s cubic-bezier(0.4,0,0.2,1), opacity 0.25s ease',
          }}
        >
          <div className="mx-5 mt-1 mb-2 rounded-2xl bg-[rgba(25,23,20,0.85)] backdrop-blur-xl border border-white/[0.06] overflow-hidden shadow-xl">
            {tile.items.map((sub, i) => (
              <button
                key={sub.href}
                onClick={() => onNavigate(sub.href)}
                className="w-full flex items-center justify-between px-5 py-3 hover:bg-white/[0.04] active:bg-white/[0.07]"
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  borderBottom: i < tile.items.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? 'translateY(0)' : 'translateY(-6px)',
                  transition: `opacity 0.25s ease ${i * 35}ms, transform 0.25s ease ${i * 35}ms, background 0.15s`,
                }}
              >
                <span className="font-sans text-[13px] text-white/70 font-medium tracking-wide">{sub.label}</span>
                <ChevronRight size={13} className="text-ndfm-gold/40 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function HomeNavigationTiles() {
  const navigate = useNavigate();
  const [openTile, setOpenTile] = useState(null);

  const handleNavigate = (href) => {
    setOpenTile(null);
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="py-5 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <p className="font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3 px-1">ACCESO RÁPIDO</p>
      <div className="space-y-2.5">
        {TILES.map(tile => (
          <TileItem
            key={tile.href}
            tile={tile}
            isOpen={openTile === tile.href}
            onToggle={() => setOpenTile(openTile === tile.href ? null : tile.href)}
            onNavigate={handleNavigate}
          />
        ))}
      </div>
    </section>
  );
}