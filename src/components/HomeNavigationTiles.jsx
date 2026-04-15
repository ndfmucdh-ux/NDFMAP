import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Calendar, BookOpen, Heart, Sparkles, DollarSign, MessageCircle, ChevronRight, ChevronDown } from "lucide-react";

const TILES = [
  {
    label: "Media",
    href: "/mensajes-hub",
    icon: Play,
    iconColor: "bg-orange-500",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    items: [
      { label: "Blog de Predicaciones", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Predicadores", href: "/predicadores" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },
  {
    label: "Eventos",
    href: "/calendario",
    icon: Calendar,
    iconColor: "bg-green-500",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=60",
    items: [
      { label: "Calendario", href: "/calendario" },
      { label: "Registro de Eventos", href: "/registro-eventos" },
    ],
  },
  {
    label: "Ministerios",
    href: "/ministerios-hub",
    icon: Heart,
    iconColor: "bg-purple-500",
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
  {
    label: "Devocional",
    href: "/devocionales",
    icon: BookOpen,
    iconColor: "bg-blue-500",
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
    items: [
      { label: "Devocionales", href: "/devocionales" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Discipulado", href: "/clases-discipulado" },
    ],
  },
  {
    label: "Notas",
    href: "/notas",
    icon: BookOpen,
    iconColor: "bg-teal-500",
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=60",
  },
  {
    label: "Próximos Pasos",
    href: "/primeros-pasos-hub",
    icon: Sparkles,
    iconColor: "bg-amber-500",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=60",
    items: [
      { label: "Onboarding", href: "/onboarding" },
      { label: "Nuevos Creyentes", href: "/nuevos-creyentes" },
      { label: "Mentoría", href: "/mentoria" },
    ],
  },
  {
    label: "Sembrar",
    href: "/donaciones",
    icon: DollarSign,
    iconColor: "bg-yellow-600",
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&q=60",
  },
  {
    label: "Chat",
    href: "/chat",
    icon: MessageCircle,
    iconColor: "bg-rose-500",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=60",
    items: [
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Muro de Fe", href: "/muro-de-fe" },
      { label: "Testimonios", href: "/testimonios" },
    ],
  },
];

export default function HomeNavigationTiles() {
  const navigate = useNavigate();
  const [openTile, setOpenTile] = useState(null);

  const handleTileClick = (tile) => {
    if (tile.items && tile.items.length > 0) {
      setOpenTile(openTile === tile.href ? null : tile.href);
    } else {
      navigate(tile.href);
      window.scrollTo({ top: 0 });
    }
  };

  const handleSubClick = (href) => {
    setOpenTile(null);
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <p className="font-sans text-[11px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4 px-1">ACCESO RÁPIDO</p>
      <div className="space-y-2.5">
        {TILES.map(tile => {
          const Icon = tile.icon;
          const hasItems = tile.items && tile.items.length > 0;
          const isOpen = openTile === tile.href;
          return (
            <div key={tile.href}>
              <button
                onClick={() => handleTileClick(tile)}
                className="w-full relative overflow-hidden rounded-[1.25rem] h-[68px] lg:h-[76px] group active:scale-[0.98] border border-white/[0.08] hover:border-white/20"
                style={{ WebkitTapHighlightColor: 'transparent', transition: 'transform 0.15s ease, border-color 0.2s' }}
              >
                <img
                  src={tile.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-45"
                  style={{ transition: 'opacity 0.3s' }}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/85 via-[#171411]/60 to-[#171411]/25" />

                <div className="relative z-10 flex items-center h-full px-5 gap-4">
                  <div className={`w-10 h-10 rounded-xl ${tile.iconColor} flex items-center justify-center shrink-0 shadow-lg`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <span className="font-sans font-bold text-white text-[15px] flex-1 text-left">{tile.label}</span>
                  {hasItems ? (
                    <ChevronDown
                      size={18}
                      className="text-white/40 group-hover:text-white/60 shrink-0"
                      style={{ transition: 'transform 0.25s ease, color 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    />
                  ) : (
                    <ChevronRight size={18} className="text-white/30 group-hover:text-white/60 shrink-0" style={{ transition: 'color 0.2s' }} />
                  )}
                </div>
              </button>

              {/* Dropdown sub-items */}
              {hasItems && isOpen && (
                <div
                  className="ml-6 mr-2 mt-1 border-l-2 border-ndfm-gold/20 pl-4 space-y-1 overflow-hidden"
                  style={{ animation: 'fadeSlideDown 0.2s ease-out' }}
                >
                  {tile.items.map(sub => (
                    <button
                      key={sub.href}
                      onClick={() => handleSubClick(sub.href)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.05] hover:border-ndfm-gold/20 active:scale-[0.98]"
                      style={{ WebkitTapHighlightColor: 'transparent', transition: 'background 0.15s, border-color 0.15s, transform 0.1s' }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-ndfm-gold/50 shrink-0" />
                      <span className="font-sans text-[13px] text-white/65 hover:text-ndfm-gold font-medium text-left" style={{ transition: 'color 0.15s' }}>
                        {sub.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}