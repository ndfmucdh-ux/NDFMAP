import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Calendar, BookOpen, Heart, Sparkles, DollarSign, MessageCircle, ChevronRight, ChevronDown, StickyNote } from "lucide-react";

const TILES = [
  { label: "Media", href: "/mensajes-hub", icon: Play, color: "bg-orange-500",
    items: [
      { label: "Predicaciones", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Predicadores", href: "/predicadores" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },
  { label: "Eventos", href: "/calendario", icon: Calendar, color: "bg-green-500",
    items: [
      { label: "Calendario", href: "/calendario" },
      { label: "Registro", href: "/registro-eventos" },
    ],
  },
  { label: "Ministerios", href: "/ministerios-hub", icon: Heart, color: "bg-purple-500",
    items: [
      { label: "SuperKids", href: "/superkids" },
      { label: "YouthVerse", href: "/youthverse" },
      { label: "Hijas del Rey", href: "/hijas-del-rey" },
      { label: "Matrimonios", href: "/matrimonios" },
      { label: "Casas de Vida", href: "/casas-de-vida" },
      { label: "Voluntarios", href: "/voluntarios" },
    ],
  },
  { label: "Devocional", href: "/devocionales", icon: BookOpen, color: "bg-blue-500",
    items: [
      { label: "Devocionales", href: "/devocionales" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Rutas", href: "/rutas" },
      { label: "Discipulado", href: "/clases-discipulado" },
    ],
  },
  { label: "Notas", href: "/notas", icon: StickyNote, color: "bg-teal-500" },
  { label: "Próximos Pasos", href: "/primeros-pasos-hub", icon: Sparkles, color: "bg-amber-500",
    items: [
      { label: "Onboarding", href: "/onboarding" },
      { label: "Nuevos Creyentes", href: "/nuevos-creyentes" },
      { label: "Mentoría", href: "/mentoria" },
    ],
  },
  { label: "Sembrar", href: "/donaciones", icon: DollarSign, color: "bg-yellow-600" },
  { label: "Chat", href: "/chat", icon: MessageCircle, color: "bg-rose-500",
    items: [
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Muro de Fe", href: "/muro-de-fe" },
      { label: "Testimonios", href: "/testimonios" },
    ],
  },
];

function TileItem({ tile, isOpen, onToggle, onNavigate }) {
  const Icon = tile.icon;
  const hasItems = tile.items && tile.items.length > 0;
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isOpen ? contentRef.current.scrollHeight : 0);
    }
  }, [isOpen]);

  return (
    <div>
      <button
        onClick={() => hasItems ? onToggle() : onNavigate(tile.href)}
        className="w-full flex items-center gap-3.5 px-3 py-2 rounded-full bg-white/[0.04] border border-white/[0.07] hover:border-white/15 active:scale-[0.97]"
        style={{ WebkitTapHighlightColor: 'transparent', transition: 'transform 0.12s ease, border-color 0.2s, background 0.2s' }}
      >
        <div className={`w-9 h-9 rounded-full ${tile.color} flex items-center justify-center shrink-0 shadow-md`}>
          <Icon size={17} className="text-white" strokeWidth={2.2} />
        </div>
        <span className="font-sans font-semibold text-white text-[14px] flex-1 text-left">{tile.label}</span>
        {hasItems ? (
          <ChevronDown
            size={16}
            className="text-white/35 shrink-0 mr-1"
            style={{ transition: 'transform 0.25s cubic-bezier(0.4,0,0.2,1)', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}
          />
        ) : (
          <ChevronRight size={16} className="text-white/25 shrink-0 mr-1" />
        )}
      </button>

      {/* Animated dropdown */}
      {hasItems && (
        <div
          ref={contentRef}
          className="overflow-hidden"
          style={{
            height,
            opacity: isOpen ? 1 : 0,
            transition: 'height 0.28s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease',
          }}
        >
          <div className="ml-7 mt-1.5 mb-1 border-l border-ndfm-gold/15 pl-3.5 space-y-0.5">
            {tile.items.map((sub, i) => (
              <button
                key={sub.href}
                onClick={() => onNavigate(sub.href)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-full hover:bg-white/[0.05] active:scale-[0.97]"
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'background 0.15s, transform 0.1s',
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? 'translateX(0)' : 'translateX(-8px)',
                  transitionDelay: isOpen ? `${i * 30}ms` : '0ms',
                  transitionProperty: 'opacity, transform, background',
                  transitionDuration: '0.22s, 0.22s, 0.15s',
                }}
              >
                <span className="w-1 h-1 rounded-full bg-ndfm-gold/40 shrink-0" />
                <span className="font-sans text-[12.5px] text-white/55 font-medium">{sub.label}</span>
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
      <div className="space-y-1.5">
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