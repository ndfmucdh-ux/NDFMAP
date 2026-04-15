import { useNavigate } from "react-router-dom";
import { Play, Calendar, BookOpen, Heart, Sparkles, DollarSign, MessageCircle, ChevronRight } from "lucide-react";

const TILES = [
  {
    label: "Media",
    href: "/mensajes-hub",
    icon: Play,
    iconColor: "bg-orange-500",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
  },
  {
    label: "Eventos",
    href: "/calendario",
    icon: Calendar,
    iconColor: "bg-green-500",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=60",
  },
  {
    label: "Ministerios",
    href: "/ministerios-hub",
    icon: Heart,
    iconColor: "bg-purple-500",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=800&q=60",
  },
  {
    label: "Devocional",
    href: "/devocionales",
    icon: BookOpen,
    iconColor: "bg-blue-500",
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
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
  },
];

export default function HomeNavigationTiles() {
  const navigate = useNavigate();

  return (
    <section className="py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <p className="font-sans text-[11px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4 px-1">ACCESO RÁPIDO</p>
      <div className="space-y-3">
        {TILES.map(tile => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.href}
              onClick={() => { navigate(tile.href); window.scrollTo({ top: 0 }); }}
              className="w-full relative overflow-hidden rounded-2xl h-[72px] lg:h-[80px] group active:scale-[0.98] border border-white/[0.08] hover:border-white/20"
              style={{ WebkitTapHighlightColor: 'transparent', transition: 'transform 0.15s ease, border-color 0.2s' }}
            >
              {/* Background image */}
              <img
                src={tile.image}
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-50"
                style={{ transition: 'opacity 0.3s' }}
                loading="lazy"
              />
              {/* Dark overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/80 via-[#171411]/60 to-[#171411]/30" />

              {/* Content */}
              <div className="relative z-10 flex items-center h-full px-5 gap-4">
                <div className={`w-10 h-10 rounded-xl ${tile.iconColor} flex items-center justify-center shrink-0 shadow-lg`}>
                  <Icon size={20} className="text-white" />
                </div>
                <span className="font-sans font-bold text-white text-[16px] flex-1 text-left">{tile.label}</span>
                <ChevronRight size={20} className="text-white/30 group-hover:text-white/60 shrink-0" style={{ transition: 'color 0.2s' }} />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}