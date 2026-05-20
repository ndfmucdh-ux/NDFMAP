import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Play, Calendar, BookOpen, StickyNote, Sparkles, DollarSign, MessageCircle, Users, Church, ClipboardList, MapPin, ListChecks, Radio } from "lucide-react";
import NavModal from "./NavModal";
import { useAuth } from "@/lib/AuthContext";
import { nativeHaptics } from "@/lib/native";

const LEADER_ROLES = ["admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const TILES = [
  // ── Redes Apostólicas (first) ──
  { label: "Red Apostólica UCDH", href: "/red-ucdh", icon: Church,
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    items: [
      { label: "Directorio UCDH", href: "/red-ucdh" },
      { label: "Ap. Danny Soria", href: "/ap-danny-soria", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/e0c915473_IMG_1359.JPG" },
      { label: "Ap. Damaris Soria", href: "/ap-damaris-soria", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8c9e47d61_IMG_5126.jpg" },
      { label: "Sermones UCDH", href: "/sermones-ucdh" },
      { label: "Multi-Site UCDH", href: "/multi-site-ucdh" },
      { type: "divider" },
      { label: "🔒 Hub de Líderes", href: "/leaders-hub", leaderOnly: true },
      { label: "🔒 Dashboard Líderes", href: "/leaders-dashboard", leaderOnly: true },
      { label: "🔒 Lumina Command", href: "/lumina", leaderOnly: true },
      { label: "🔒 Admin Centro", href: "/admin/centro", leaderOnly: true },
      { label: "🔒 Reportes", href: "/admin/reportes", leaderOnly: true },
      { label: "🔒 Análisis", href: "/admin/analisis", leaderOnly: true },
      { label: "🔒 Pastoral", href: "/admin/pastoral", leaderOnly: true },
      { label: "🔒 Personas CRM", href: "/people-crm", leaderOnly: true },
      { label: "🔒 Tareas", href: "/tareas", leaderOnly: true },
      { label: "🔒 Chat Pastoral", href: "/chat-pastoral", leaderOnly: true },
      { label: "🔒 Guardería", href: "/guarderia", leaderOnly: true },
      { label: "🔒 Multi-Campus", href: "/campus", leaderOnly: true },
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

  // ── Próximos Pasos, Comunidad, Ministerios ──
  { label: "Próximos Pasos", href: "/primeros-pasos-hub", icon: Sparkles,
    image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=800&q=60",
    items: [
      { label: "Primeros Pasos Hub", href: "/primeros-pasos-hub" },
      { label: "Onboarding", href: "/onboarding" },
      { label: "Nuevos Creyentes", href: "/nuevos-creyentes" },
      { label: "Planea Tu Visita", href: "/visita" },
      { label: "Virtual Tour", href: "/virtual-tour" },
      { label: "Mentoría", href: "/mentoria" },
      { label: "Mentoría Personal", href: "/ministerio-mentores" },
    ],
  },
  { label: "Comunidad", href: "/comunidad", icon: Users,
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
    items: [
      { label: "Muro de Oración", href: "/oracion" },
      { label: "Canal de Oración", href: "/canal-oracion" },
      { label: "Círculos de Oración", href: "/circulos-oracion" },
      { label: "Peticiones de Oración", href: "/peticiones" },
      { label: "Noticias", href: "/noticias" },
      { label: "Directorio", href: "/directorio" },
      { label: "Encuestas", href: "/encuestas" },
      { label: "Formularios", href: "/formularios" },
      { label: "Chat Pastoral", href: "/chat-pastoral" },
      { label: "Testimonios Multimedia", href: "/testimonios-multimedia" },
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Muro de Fe", href: "/muro-de-fe" },
      { label: "Testimonios", href: "/testimonios" },
      { label: "Suscripciones", href: "/suscripciones" },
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

  // ── Media & Chat ──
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
  /* Chat items merged into Comunidad */

  // ── Crecimiento Espiritual ──
  { label: "La Biblia", href: "/biblia", icon: BookOpen,
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
    items: [
      { label: "Biblia Interactiva", href: "/biblia" },
      { label: "Génesis", href: "/biblia?book=1&chapter=1" },
      { label: "Salmos", href: "/biblia?book=19&chapter=1" },
      { label: "Proverbios", href: "/biblia?book=20&chapter=1" },
      { label: "Juan", href: "/biblia?book=43&chapter=1" },
    ],
  },
  /* Planes de Lectura merged into Discipulados */
  { label: "Discipulados", href: "/devocionales", icon: BookOpen,
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
    items: [
      { label: "Devocionales", href: "/devocionales" },
      { label: "Biblia Interactiva", href: "/biblia" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Retos Espirituales", href: "/retos" },
      { label: "Discipulado", href: "/clases-discipulado" },
      { label: "Biblioteca Multimedia", href: "/biblioteca" },
      { label: "Mis Descargas", href: "/mis-descargas" },
      { label: "7 Días de Oración", href: "/planes-lectura" },
      { label: "Fe Inquebrantable", href: "/planes-lectura" },
      { label: "Identidad en Cristo", href: "/planes-lectura" },
    ],
  },
  { label: "Tareas & Notas", href: "/tareas", icon: ListChecks,
    image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&q=60",
    items: [
      { label: "Mis Tareas", href: "/tareas" },
      { label: "Notas Espirituales", href: "/notas" },
    ],
  },

  // ── Eventos, Ubicación, Dar ──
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
  { label: "Encuéntranos en Michigan", href: "/campus", icon: MapPin,
    image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&q=60",
    items: [
      { label: "Mapa y Ubicaciones", href: "/campus" },
      { label: "Virtual Tour", href: "/virtual-tour" },
    ],
  },
  { label: "Sembrar", href: "/donaciones", icon: DollarSign,
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&q=60",
    items: [
      { label: "Diezmos, Semillas, Primicias", href: "/donaciones" },
      { label: "Tienda UCDH", href: "/sanctuary" },
      { label: "Tienda FCD", href: "/tienda-fcd" },
      { label: "Mis Envíos", href: "/mis-envios" },
    ],
  },
  // ── En Vivo (bottom) ──
  { label: "En Vivo", href: "/transmision", icon: Radio,
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=60",
    items: [
      { label: "Transmisión En Vivo", href: "/transmision" },
      { label: "YouTube", href: "https://www.youtube.com/@naciondefe" },
    ],
  },

  // ── Palabra para esta temporada ──
  { label: "Jeremías 29:11", href: null, icon: BookOpen, isScripture: true,
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
    subtitle: "Palabra para esta temporada",
    items: null,
  },

  // ── Leader Only ──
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

  // Scripture display-only pill
  if (tile.isScripture) {
    return (
      <div
        className="w-full relative overflow-hidden rounded-2xl h-[82px] lg:h-[80px]"
        style={{
          border: '1px solid rgba(209,171,92,0.30)',
          boxShadow: '0 4px 20px rgba(209,171,92,0.12), 0 2px 8px rgba(0,0,0,0.3)',
        }}
      >
        <img src={tile.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(0.30) saturate(1.4)' }} loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
        <div className="relative z-10 flex items-center justify-center h-full px-5 text-center">
          <div>
            <span className="font-serif font-black text-ndfm-gold text-[20px] tracking-wide block">{tile.label}</span>
            <span className="font-sans text-[10px] text-white/30 tracking-[2px] uppercase block mt-0.5">{tile.subtitle}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => hasItems ? onOpenModal(tile) : onNavigate(tile.href)}
      className="w-full relative overflow-hidden rounded-2xl h-[82px] lg:h-[80px] active:scale-[0.98]"
      style={{
        WebkitTapHighlightColor: 'transparent',
        transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)',
        border: '1px solid rgba(209,171,92,0.30)',
        boxShadow: '0 4px 20px rgba(209,171,92,0.12), 0 2px 8px rgba(0,0,0,0.3)',
      }}
    >
      <img
        src={tile.image}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'brightness(0.40) saturate(1.4)' }}
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent" />

      <div className="relative z-10 flex items-center justify-center h-full px-5">
        <div className="text-center">
          <span className="font-sans font-bold text-white text-[17px] tracking-wide block">
            {tile.label}
          </span>
          <span className="font-sans text-[11px] text-white/30 tracking-wide block mt-0.5">
            {tile.items ? `${tile.items.length} secciones` : "Abrir"}
          </span>
        </div>
        <ChevronRight size={16} className="text-ndfm-gold/30 shrink-0 absolute right-5" />
      </div>
    </button>
  );
}

/* Half-pill pairs removed — Bible is now a full tile, Visita merged into Próximos Pasos, 
   Devocional merged into Discípulados, Oración merged into Comunidad */

/* HalfPill removed — all navigation items are now full-width tiles */

export default function HomeNavigationTiles() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [modalTile, setModalTile] = useState(null);
  const userRole = user?.role || "user";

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
    <section className="pt-4 px-3 lg:px-20 max-w-[1200px] mx-auto" style={{ paddingBottom: 0, marginBottom: 0 }}>
      
      <div className="space-y-1.5">
        {visibleTiles.map(tile => (
          <TileItem
            key={tile.href}
            tile={tile}
            onOpenModal={handleOpenModal}
            onNavigate={handleNavigate}
          />
        ))}

        {/* Half-pill pairs removed */}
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