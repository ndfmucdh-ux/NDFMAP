import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Play, Calendar, Heart, BookOpen, StickyNote, Sparkles, DollarSign, MessageCircle, Users, Church, ClipboardList, MapPin, Share2, Flame, ListChecks, Radio } from "lucide-react";
import AnimatedIcon from "./AnimatedIcon";
import NavModal from "./NavModal";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { nativeHaptics } from "@/lib/native";

const LEADER_ROLES = ["admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const TILES = [
  { label: "En Vivo", href: "/transmision", icon: Radio,
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=60",
    items: [
      { label: "Transmisión En Vivo", href: "/transmision" },
      { label: "YouTube", href: "https://www.youtube.com/@naciondefe" },
    ],
  },
  { label: "Red Apostólica FCD", href: "/red-fcd", icon: Church,
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    items: [
      { label: "Hub Ap. FCD", href: "/red-fcd" },
      { label: "Directorio FCD", href: "/directorio-fcd" },
      { label: "Ap. Rafael Mojica", href: "/apostoles", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg" },
      { label: "Ap. Claribel Mojica", href: "/ap-claribel-mojica", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg" },
    ],
  },
  { label: "Red Apostólica UCDH", href: "/red-ucdh", icon: Church,
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    items: [
      { label: "Directorio UCDH", href: "/red-ucdh" },
      { label: "Ap. Danny Soria", href: "/ap-danny-soria", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/e0c915473_IMG_1359.JPG" },
      { label: "Ap. Damaris Soria", href: "/ap-damaris-soria", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8c9e47d61_IMG_5126.jpg" },
    ],
  },
  { label: "Planes de Lectura", href: "/planes-lectura", icon: BookOpen,
    image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=800&q=60",
    items: [
      { label: "Todos los Planes", href: "/planes-lectura" },
      { label: "7 Días de Oración", href: "/planes-lectura" },
      { label: "Fe Inquebrantable", href: "/planes-lectura" },
      { label: "Identidad en Cristo", href: "/planes-lectura" },
    ],
  },
  { label: "Media", href: "/mensajes-hub", icon: Play,
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    items: [
      { label: "Predicaciones Recientes", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Predicadores", href: "/predicadores" },
      { label: "Audio & Podcasts", href: "/audio-sermones" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },
  { label: "Próximos Eventos", href: "/categorias-eventos", icon: Calendar,
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=60",
    items: [
      { label: "Escuelas de Ministerios", href: "/categorias-eventos?cat=escuelas_ministerios" },
      { label: "Eventos Especiales", href: "/categorias-eventos?cat=eventos_especiales" },
      { label: "Escuela Matrimonios", href: "/categorias-eventos?cat=escuela_matrimonios" },
      { label: "Escuela Dimensiones", href: "/categorias-eventos?cat=escuela_dimensiones" },
      { label: "Fellowship", href: "/categorias-eventos?cat=fellowship" },
      { label: "Meet The Ministries", href: "/categorias-eventos?cat=meet_ministries" },
      { label: "Calendario", href: "/calendario" },
      { label: "Check-In QR", href: "/checkin" },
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
    ],
  },
  { label: "Notas", href: "/notas", icon: StickyNote,
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=60",
    items: [
      { label: "Notas Espirituales", href: "/notas" },
    ],
  },
  { label: "Sembrar", href: "/donaciones", icon: DollarSign,
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&q=60",
    items: [
      { label: "Diezmos y Ofrendas", href: "/donaciones" },
      { label: "Tienda UCDH", href: "/sanctuary" },
      { label: "Tienda FCD", href: "/tienda-fcd" },
      { label: "Mis Envíos", href: "/mis-envios" },
    ],
  },
  { label: "Chat", href: "/chat", icon: MessageCircle,
    image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=800&q=60",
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
  { label: "Datos Compartidos", href: "/shared-data", icon: Share2,
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=60",
    items: [
      { label: "Datos Compartidos", href: "/shared-data" },
    ],
  },
  { label: "Tareas", href: "/tareas", icon: ListChecks,
    image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&q=60",
    items: [
      { label: "Mis Tareas", href: "/tareas" },
    ],
  },

  { label: "Celebración Semanal", href: "/service-planner", icon: ClipboardList, leaderOnly: true,
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    items: [
      { label: "Lumina Command", href: "/lumina" },
      { label: "Planificador", href: "/service-planner" },
      { label: "A/V Team", href: "/av-team" },
      { label: "Production Team", href: "/production-team" },
      { label: "Floor Managers", href: "/floor-managers" },
    ],
  },
];

function TileItem({ tile, onOpenModal, onNavigate }) {
  const hasItems = tile.items && tile.items.length > 0;
  const TileIcon = tile.icon;

  return (
    <button
      onClick={() => hasItems ? onOpenModal(tile) : onNavigate(tile.href)}
      className="w-full relative overflow-hidden rounded-2xl h-[86px] lg:h-[78px] active:scale-[0.98]"
      style={{
        WebkitTapHighlightColor: 'transparent',
        transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)',
        border: '1px solid rgba(209,171,92,0.25)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.25), 0 0 0 0.5px rgba(209,171,92,0.08)',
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

      <div className="relative z-10 flex items-center h-full px-5 gap-4">
        {TileIcon && (
          <AnimatedIcon
            icon={TileIcon}
            size={20}
            containerSize="w-10 h-10"
            gradient="gold"
            animate={true}
          />
        )}

        <div className="flex-1 min-w-0">
          <span className="font-sans font-bold text-white text-[16px] tracking-wide block truncate">
            {tile.label}
          </span>
          <span className="font-sans text-[11px] text-white/30 tracking-wide block mt-0.5">
            {tile.items ? `${tile.items.length} secciones` : "Abrir"}
          </span>
        </div>

        <ChevronRight size={16} className="text-ndfm-gold/30 shrink-0" />
      </div>
    </button>
  );
}

/* Half-width pill pairs at the bottom of the pill list */
const HALF_PILL_PAIRS = [
  [
    { label: "La Biblia", href: "/biblia", icon: BookOpen, image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80",
      items: [
        { label: "Génesis", href: "/biblia", image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&q=60" },
        { label: "Salmos", href: "/biblia", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60" },
        { label: "Proverbios", href: "/biblia", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60" },
        { label: "Juan", href: "/biblia", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
      ],
    },
    { label: "Planea Tu Visita", href: "/onboarding", icon: MapPin, image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80",
      items: [
        { label: "Guía de Visita", href: "/onboarding", image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60" },
        { label: "Virtual Tour", href: "/virtual-tour", image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=60" },
      ],
    },
  ],
  [
    { label: "Oración", href: "/oracion", icon: Heart, image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=80",
      items: [
        { label: "Muro de Oración", href: "/oracion", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60" },
        { label: "Canal de Oración", href: "/canal-oracion", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
        { label: "Círculos", href: "/circulos-oracion", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
        { label: "Peticiones", href: "/peticiones", image: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=400&q=60" },
      ],
    },
    { label: "Devocional", href: "/devocionales", icon: BookOpen, image: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=600&q=80", showDevocional: true,
      items: [
        { label: "Devocionales", href: "/devocionales" },
        { label: "Biblia Interactiva", href: "/biblia" },
        { label: "Planes de Lectura", href: "/planes-lectura" },
      ],
    },
  ],
];

function HalfPill({ pill, onNavigate, devocionalTitle, onOpenModal }) {
  const Icon = pill.icon;
  const hasItems = pill.items && pill.items.length > 0;

  return (
    <div className="flex-1 min-w-0">
      <button
        onClick={() => hasItems ? onOpenModal(pill) : onNavigate(pill.href)}
        className="w-full relative overflow-hidden rounded-2xl h-[72px] active:scale-[0.98]"
        style={{ WebkitTapHighlightColor: 'transparent', transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)', border: '1px solid rgba(209,171,92,0.25)', boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}
      >
        <img src={pill.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(0.28)' }} loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
        <div className="relative z-10 flex items-center h-full px-4 gap-2.5">
          <AnimatedIcon
            icon={Icon}
            size={16}
            containerSize="w-7 h-7"
            gradient="gold"
            animate={true}
          />
          <div className="flex-1 text-left min-w-0">
            <span className="font-sans font-semibold text-white text-[13px] tracking-wide block truncate">{pill.label}</span>
            {pill.showDevocional && devocionalTitle && (
              <span className="font-sans text-[9px] text-ndfm-gold/70 truncate block">{devocionalTitle}</span>
            )}
          </div>
          <ChevronRight size={14} className="text-white/40 shrink-0" />
        </div>
      </button>
    </div>
  );
}

export default function HomeNavigationTiles() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [modalTile, setModalTile] = useState(null);
  const [devocionalTitle, setDevocionalTitle] = useState("");
  const userRole = user?.role || "user";

  useEffect(() => {
    base44.entities.Devocional.filter({ published: true }, "-created_date", 1)
      .then(res => { if (res.length > 0) setDevocionalTitle(res[0].title); })
      .catch(() => {});
  }, []);

  const handleNavigate = (href) => {
    nativeHaptics.impact('Light');
    setModalTile(null);
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  const handleOpenModal = (tile) => {
    nativeHaptics.impact('Light');
    setModalTile(tile);
  };

  const visibleTiles = TILES
    .filter(tile => !tile.leaderOnly || LEADER_ROLES.includes(userRole))
    .map(tile => {
      if (tile.items) {
        return { ...tile, items: tile.items.filter(item => !item.leaderOnly || LEADER_ROLES.includes(userRole)) };
      }
      return tile;
    });

  // Build modal items from tile.items — preserve image if present
  const modalItems = modalTile?.items?.map(sub => ({
    label: sub.label,
    href: sub.href,
    ...(sub.image ? { image: sub.image } : {}),
  })) || null;

  return (
    <section className="py-5 px-2 lg:px-20 max-w-[1200px] mx-auto">
      
      <div className="space-y-2">
        {visibleTiles.map(tile => (
          <TileItem
            key={tile.href}
            tile={tile}
            onOpenModal={handleOpenModal}
            onNavigate={handleNavigate}
          />
        ))}

        {/* Half-width pill pairs at the bottom */}
        {HALF_PILL_PAIRS.map((pair, i) => (
          <div key={`half-${i}`} className="flex gap-2 items-start">
            {pair.map(pill => (
              <HalfPill
                key={pill.label}
                pill={pill}
                onNavigate={handleNavigate}
                devocionalTitle={devocionalTitle}
                onOpenModal={handleOpenModal}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Shared NavModal for all tiles */}
      <NavModal
        isOpen={!!modalTile}
        onClose={() => setModalTile(null)}
        label={modalTile?.label || ""}
        items={modalItems}
        heroImage={modalTile?.image}
      />
    </section>
  );
}