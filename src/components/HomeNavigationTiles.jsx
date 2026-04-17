import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, ChevronDown, Play, Calendar, Heart, BookOpen, StickyNote, Sparkles, DollarSign, MessageCircle, Home, Users, Church, ClipboardList, Tv, Radio } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";
import { base44 } from "@/api/base44Client";

const TILES = [
  { label: "Inicio", href: "/virtual-tour", icon: Home,
    image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=800&q=60",
    items: [
      { label: "Virtual Tour", href: "/virtual-tour" },
      { label: "Equipo Apostólico", href: "/equipo-ministerial" },
      { label: "Directorio de Talentos", href: "/directorio-talentos" },
    ],
  },
  { label: "Planes de Lectura", href: "/planes-lectura", icon: BookOpen,
    image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=800&q=60",
    items: [
      { label: "Todos los Planes", href: "/planes-lectura" },
      { label: "Biblia en 90 Días", href: "/planes-lectura" },
      { label: "Oración 7 Días", href: "/planes-lectura" },
      { label: "Identidad en Cristo", href: "/planes-lectura" },
    ],
  },
  { label: "Media", href: "/mensajes-hub", icon: Play,
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    items: [
      { label: "Predicaciones Recientes", href: "/blog-predicaciones" },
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
      { label: "Check-In QR", href: "/checkin" },
      { label: "Control de Asistencia", href: "/asistencia" },
    ],
  },
  { label: "Ministerios", href: "/ministerios-hub", icon: Church,
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
    items: [
      { label: "SuperKids", href: "/superkids" },
      { label: "YouthVerse", href: "/youthverse" },
      { label: "Hijas del Rey", href: "/hijas-del-rey" },
      { label: "Hijos del Rey", href: "/hijos-del-rey" },
      { label: "Matrimonios", href: "/matrimonios" },
      { label: "Casas de Vida", href: "/casas-de-vida" },
      { label: "Casa Dashboard", href: "/casa-dashboard" },
      { label: "Voluntarios", href: "/voluntarios" },
      { label: "Panel Voluntarios", href: "/panel-voluntarios" },
    ],
  },
  { label: "Discipulados", href: "/devocionales", icon: BookOpen,
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
    items: [
      { label: "Devocionales", href: "/devocionales" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Retos Espirituales", href: "/retos" },
      { label: "Discipulado", href: "/clases-discipulado" },
      { label: "Biblioteca Multimedia", href: "/biblioteca" },
      { label: "Mis Descargas", href: "/mis-descargas" },
    ],
  },
  { label: "Próximos Pasos", href: "/primeros-pasos-hub", icon: Sparkles,
    image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=800&q=60",
    items: [
      { label: "Primeros Pasos Hub", href: "/primeros-pasos-hub" },
      { label: "Onboarding", href: "/onboarding" },
      { label: "Nuevos Creyentes", href: "/nuevos-creyentes" },
      { label: "Visita NDFM", href: "/visita" },
      { label: "Mentoría", href: "/mentoria" },
      { label: "Mentoría Personal", href: "/ministerio-mentores" },
      { label: "Asistente IA (Sermón)", href: "/sermon-assistant" },
    ],
  },
  { label: "Notas", href: "/notas", icon: StickyNote,
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=60",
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
      { label: "Suscripciones", href: "/suscripciones" },
    ],
  },
  { label: "Comunidad", href: "/comunidad", icon: Users,
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
    items: [
      { label: "Canal de Oración", href: "/canal-oracion" },
      { label: "Muro de Oración", href: "/oracion" },
      { label: "Círculos de Oración", href: "/circulos-oracion" },
      { label: "Noticias", href: "/noticias" },
      { label: "Directorio", href: "/directorio" },
      { label: "Encuestas", href: "/encuestas" },
      { label: "Formularios", href: "/formularios" },
      { label: "Chat Pastoral", href: "/chat-pastoral" },
      { label: "Testimonios Multimedia", href: "/testimonios-multimedia" },
    ],
  },
  { label: "Celebración Semanal", href: "/service-planner", icon: ClipboardList,
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    items: [
      { label: "Planificador", href: "/service-planner" },
      { label: "A/V Team", href: "/av-team" },
      { label: "Production Team", href: "/production-team" },
      { label: "Floor Managers", href: "/floor-managers" },
    ],
  },
];

function TileItem({ tile, isOpen, onToggle, onNavigate }) {
  const hasItems = tile.items && tile.items.length > 0;
  const TileIcon = tile.icon;

  return (
    <div>
      <button
        onClick={() => hasItems ? onToggle() : onNavigate(tile.href)}
        className="w-full relative overflow-hidden rounded-full h-[100px] lg:h-[80px] active:scale-[0.98]"
        style={{
          WebkitTapHighlightColor: 'transparent',
          transition: 'transform 0.1s ease',
          border: '1px solid rgba(209,171,92,0.25)',
        }}
      >
        <img
          src={tile.image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'brightness(0.28)' }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />

        <div className="relative z-10 flex items-center h-full px-5 gap-3.5">
          {TileIcon && (
            <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 flex items-center justify-center shrink-0">
              <TileIcon size={20} className="text-ndfm-gold" strokeWidth={1.8} />
            </div>
          )}

          <span className="font-sans font-semibold text-white text-[17px] tracking-wide flex-1 text-left">
            {tile.label}
          </span>
          <UcdhWatermark className="absolute bottom-1 right-14 w-8 h-8" />

          {hasItems ? (
            <ChevronDown
              size={16}
              className="text-white/40 shrink-0"
              style={{
                transition: 'transform 0.25s ease',
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
              }}
            />
          ) : (
            <ChevronRight size={16} className="text-white/25 shrink-0" />
          )}
        </div>
      </button>

      {/* Dropdown — image tiles grid */}
      {hasItems && isOpen && (
        <div className="mx-3 mt-2 mb-1 rounded-2xl bg-[rgba(22,20,18,0.95)] backdrop-blur-md border border-white/[0.06] p-3 overflow-hidden">
          <div className="grid grid-cols-2 gap-2">
            {tile.items.map((sub) => (
              <button
                key={sub.label + sub.href}
                onClick={() => onNavigate(sub.href)}
                className="relative h-[56px] rounded-xl overflow-hidden text-left group active:scale-[0.97]"
                style={{ WebkitTapHighlightColor: 'transparent', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <img
                  src={tile.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ filter: 'brightness(0.2) saturate(0.6)' }}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                <div className="relative z-10 flex items-center h-full px-3 gap-2">
                  <span className="font-sans text-[12px] text-white/80 font-semibold leading-tight group-hover:text-ndfm-gold transition-colors">{sub.label}</span>
                </div>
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
      <div className="space-y-3">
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