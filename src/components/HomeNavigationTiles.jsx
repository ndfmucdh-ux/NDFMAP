import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import NavModal from "./NavModal";
import { useAuth } from "@/lib/AuthContext";
import { nativeHaptics } from "@/lib/native";

const LEADER_ROLES = ["admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const TILES = [
  // ── Redes Apostólicas ──
  { label: "Red Apostólica UCDH", href: "/red-ucdh",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    imgPos: "center 15%",
    imgBrightness: 0.65,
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
  { label: "Red Apostólica FCD", href: "/red-fcd",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    imgPos: "center 15%",
    imgBrightness: 0.65,
    items: [
      { label: "Hub Ap. FCD", href: "/red-fcd" },
      { label: "Directorio FCD", href: "/directorio-fcd" },
      { label: "Ap. Rafael Mojica", href: "/apostoles", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg" },
      { label: "Ap. Claribel Mojica", href: "/ap-claribel-mojica", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg" },
    ],
  },

  // ── Próximos Pasos ──
  { label: "Próximos Pasos", href: "/primeros-pasos-hub",
    image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&q=60",
    imgPos: "center 40%",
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

  // ── Crecer ──
  { label: "Crecer", href: "/devocionales",
    image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=800&q=60",
    imgPos: "center 50%",
    items: [
      { label: "Biblia Interactiva", href: "/biblia" },
      { label: "Devocionales", href: "/devocionales" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Clases de Discipulado", href: "/clases-discipulado" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Retos Espirituales", href: "/retos" },
      { label: "Mentoría", href: "/mentoria" },
      { label: "Notas Espirituales", href: "/notas" },
      { label: "Universidad: Dimensiones", href: "/universidad" },
    ],
  },

  // ── Conectar ──
  { label: "Conectar", href: "/comunidad",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
    imgPos: "center 35%",
    items: [
      { label: "Calendario", href: "/calendario" },
      { label: "Categorías de Eventos", href: "/categorias-eventos" },
      { label: "Muro de Oración", href: "/oracion" },
      { label: "Canal de Oración", href: "/canal-oracion" },
      { label: "Noticias", href: "/noticias" },
      { label: "Directorio", href: "/directorio" },
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Testimonios", href: "/testimonios" },
      { label: "Hub de Ministerios", href: "/ministerios-hub" },
      { label: "Voluntarios", href: "/voluntarios" },
      { label: "Sembrar", href: "/donaciones" },
    ],
  },

  // ── Comunidad ──
  { label: "Comunidad", href: "/comunidad",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=60",
    imgPos: "center 40%",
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
  { label: "Ministerios", href: "/ministerios-hub",
    image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&q=60",
    imgPos: "center 30%",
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

  // ── Media ──
  { label: "Media", href: "/mensajes-hub",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    imgPos: "center 60%",
    items: [
      { label: "Predicaciones Recientes", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Predicadores", href: "/predicadores" },
      { label: "Audio & Podcasts", href: "/audio-sermones" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },

  // ── Location ──
  { label: "Encuéntranos en Michigan", href: "/campus",
    image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&q=60",
    imgPos: "center 50%",
    items: [
      { label: "Mapa y Ubicaciones", href: "/campus" },
      { label: "Virtual Tour", href: "/virtual-tour" },
    ],
  },

  // ── En Vivo ──
  { label: "En Vivo", href: "/transmision",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=60",
    imgPos: "center 45%",
    items: [
      { label: "Transmisión En Vivo", href: "/transmision" },
      { label: "YouTube", href: "https://www.youtube.com/@naciondefe" },
    ],
  },

  // ── Scripture ──
  { label: "Jeremías 29:11", href: null, isScripture: true,
    image: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=800&q=60",
    imgPos: "center 60%",
    subtitle: "Palabra para esta temporada",
  },

  // ── Leader Only ──
  { label: "Celebración Semanal", href: "/service-planner", leaderOnly: true,
    image: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&q=60",
    imgPos: "center 40%",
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

  if (tile.isScripture) {
    return (
      <div
        className="w-full relative overflow-hidden rounded-2xl h-[82px] lg:h-[80px]"
        style={{ border: '1px solid rgba(209,171,92,0.30)', boxShadow: '0 4px 20px rgba(209,171,92,0.12), 0 2px 8px rgba(0,0,0,0.3)' }}
      >
        <img src={tile.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(0.45) saturate(1.3)', objectPosition: tile.imgPos || 'center 30%' }} loading="lazy" />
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

  const handleClick = () => {
    if (hasItems) { onOpenModal(tile); return; }
    onNavigate(tile.href);
  };

  return (
    <button
      onClick={handleClick}
      className="w-full relative overflow-hidden rounded-2xl h-[82px] lg:h-[80px] active:scale-[0.98]"
      style={{
        WebkitTapHighlightColor: 'transparent',
        transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)',
        border: '1px solid rgba(209,171,92,0.30)',
        boxShadow: '0 4px 20px rgba(209,171,92,0.12), 0 2px 8px rgba(0,0,0,0.3)',
      }}
    >
      <img src={tile.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: `brightness(${tile.imgBrightness || 0.50}) saturate(1.3)`, objectPosition: tile.imgPos || 'center 30%' }} loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent" />
      <div className="relative z-10 flex items-center justify-center h-full px-5">
        <span className="font-sans font-bold text-white text-[17px] tracking-wide">{tile.label}</span>
        <ChevronRight size={16} className="text-ndfm-gold/30 shrink-0 absolute right-5" />
      </div>
    </button>
  );
}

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
            key={tile.label}
            tile={tile}
            onOpenModal={handleOpenModal}
            onNavigate={handleNavigate}
          />
        ))}
      </div>

      <NavModal
        isOpen={!!modalTile}
        onClose={() => setModalTile(null)}
        label={modalTile?.label || ""}
        items={modalItems}
        heroImage={modalTile?.image}
        heroImagePos={modalTile?.imgPos}
      />


    </section>
  );
}