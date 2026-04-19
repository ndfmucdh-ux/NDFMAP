import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, ChevronDown, Play, Calendar, Heart, BookOpen, StickyNote, Sparkles, DollarSign, MessageCircle, Home, Users, Church, ClipboardList, MapPin, Share2, Flame, ListChecks } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";

const LEADER_ROLES = ["admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];

const SUB_IMAGES = {
  "/categorias-eventos?cat=escuelas_ministerios": "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=400&q=60",
  "/categorias-eventos?cat=eventos_especiales": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60",
  "/categorias-eventos?cat=escuela_matrimonios": "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&q=60",
  "/categorias-eventos?cat=escuela_dimensiones": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60",
  "/categorias-eventos?cat=fellowship": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60",
  "/categorias-eventos?cat=meet_ministries": "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=60",
  "/categorias-eventos": "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&q=60",
  "/virtual-tour": "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=60",
  "/equipo-ministerial": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60",
  "/directorio-talentos": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60",
  "/planes-lectura": "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=400&q=60",
  "/blog-predicaciones": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
  "/series-predicaciones": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60",
  "/predicadores": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400&q=60",
  "/red-ucdh": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/5702be302_HeaderNDFK.jpg",
  "/apostoles": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/5702be302_HeaderNDFK.jpg",
  "/ap-danny-soria": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/485c10e3b_Apostoldanny.png",
  "/ap-damaris-soria": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/523ca9b94_Apostoldamaris.png",
  "/galeria": "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&q=60",
  "/transmision": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&q=60",
  "/calendario": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60",
  "/registro-eventos": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&q=60",
  "/checkin": "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=400&q=60",
  "/asistencia": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=60",
  "/superkids": "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60",
  "/youthverse": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
  "/hijas-del-rey": "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=400&q=60",
  "/hijos-del-rey": "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=400&q=60",
  "/matrimonios": "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&q=60",
  "/casas-de-vida": "https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?w=400&q=60",
  "/casa-dashboard": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=60",
  "/voluntarios": "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400&q=60",
  "/panel-voluntarios": "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=400&q=60",
  "/devocionales": "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=400&q=60",
  "/rutas": "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&q=60",
  "/retos": "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=400&q=60",
  "/clases-discipulado": "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=400&q=60",
  "/biblioteca": "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&q=60",
  "/mis-descargas": "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=400&q=60",
  "/primeros-pasos-hub": "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60",
  "/onboarding": "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60",
  "/nuevos-creyentes": "https://images.unsplash.com/photo-1470115636492-6d2b56f9b754?w=400&q=60",
  "/visita": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
  "/mentoria": "https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=400&q=60",
  "/ministerio-mentores": "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&q=60",
  "/sermon-assistant": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=60",
  "/notas": "https://images.unsplash.com/photo-1517842645767-c639042777db?w=400&q=60",
  "/donaciones": "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400&q=60",
  "/chat": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=60",
  "/muro-de-fe": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60",
  "/testimonios": "https://images.unsplash.com/photo-1475137979732-b349acb6b7e3?w=400&q=60",
  "/suscripciones": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=60",
  "/canal-oracion": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60",
  "/oracion": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60",
  "/circulos-oracion": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60",
  "/noticias": "https://images.unsplash.com/photo-1504711434969-e33886168d9c?w=400&q=60",
  "/directorio": "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60",
  "/encuestas": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=60",
  "/formularios": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=60",
  "/chat-pastoral": "https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=400&q=60",
  "/testimonios-multimedia": "https://images.unsplash.com/photo-1475137979732-b349acb6b7e3?w=400&q=60",
  "/service-planner": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
  "/av-team": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&q=60",
  "/production-team": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&q=60",
  "/floor-managers": "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=60",
  "/audio-sermones": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&q=60",
  "/mensajes-hub": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
  "/ministerios-hub": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
  "/comunidad": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=60",
  "/shared-data": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=60",
  "/tareas": "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=60",
  "/people-crm": "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60",
};

const TILES = [
  { label: "Inicio", href: "/virtual-tour", icon: Home,
    image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&q=60",
    items: [
      { label: "Virtual Tour", href: "/virtual-tour" },
      { label: "Equipo Apostólico", href: "/equipo-ministerial" },
      { label: "Directorio de Talentos", href: "/directorio-talentos" },
    ],
  },
  { label: "Red Apostólica UCDH", href: "/red-ucdh", icon: Church,
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/5702be302_HeaderNDFK.jpg",
    items: [
      { label: "Directorio UCDH", href: "/red-ucdh" },
      { label: "Ap. Mojica — Ministry Hub", href: "/apostoles" },
      { label: "Ap. Danny Soria — Hub", href: "/ap-danny-soria" },
      { label: "Ap. Damaris Soria — Hub", href: "/ap-damaris-soria" },
    ],
  },
  { label: "Ap. Rafael & Claribel Mojica — Ministry Hub", href: "/apostoles", icon: Church,
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/5702be302_HeaderNDFK.jpg",
  },
  { label: "Ap. Danny Soria — Ministry Hub", href: "/ap-danny-soria", icon: Church,
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/485c10e3b_Apostoldanny.png",
  },
  { label: "Ap. Damaris Soria — Ministry Hub", href: "/ap-damaris-soria", icon: Church,
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/523ca9b94_Apostoldamaris.png",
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
      { label: "Apóstoles Mojica", href: "/apostoles" },
      { label: "Ap. Danny Soria", href: "/ap-danny-soria" },
      { label: "Ap. Damaris Soria", href: "/ap-damaris-soria" },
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
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=60",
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
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=60",
  },
  { label: "Tareas", href: "/tareas", icon: ListChecks,
    image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&q=60",
  },
  { label: "Celebración Semanal", href: "/service-planner", icon: ClipboardList, leaderOnly: true,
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
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ndfm-gold/20 to-amber-500/10 flex items-center justify-center shrink-0 border border-ndfm-gold/15 shadow-[0_0_8px_rgba(209,171,92,0.15)]">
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
                  src={SUB_IMAGES[sub.href] || tile.image}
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
    { label: "Devocional", href: "/devocionales", icon: BookOpen, image: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=600&q=80", showDevocional: true },
  ],
];

function HalfPill({ pill, onNavigate, devocionalTitle, isOpen, onToggle }) {
  const Icon = pill.icon;
  const hasItems = pill.items && pill.items.length > 0;

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <button
        onClick={() => hasItems ? onToggle() : onNavigate(pill.href)}
        className="w-full relative overflow-hidden rounded-full h-[72px] active:scale-[0.98]"
        style={{ WebkitTapHighlightColor: 'transparent', transition: 'transform 0.1s ease', border: '1px solid rgba(209,171,92,0.25)' }}
      >
        <img src={pill.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(0.28)' }} loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
        <div className="relative z-10 flex items-center h-full px-4 gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-ndfm-gold/20 to-amber-500/10 flex items-center justify-center shrink-0 border border-ndfm-gold/15 shadow-[0_0_6px_rgba(209,171,92,0.12)]">
            <Icon size={16} className="text-ndfm-gold" strokeWidth={1.8} />
          </div>
          <div className="flex-1 text-left min-w-0">
            <span className="font-sans font-semibold text-white text-[13px] tracking-wide block truncate">{pill.label}</span>
            {pill.showDevocional && devocionalTitle && (
              <span className="font-sans text-[9px] text-ndfm-gold/70 truncate block">{devocionalTitle}</span>
            )}
          </div>
          {hasItems ? (
            <ChevronDown size={14} className="text-white/40 shrink-0" style={{ transition: 'transform 0.25s ease', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
          ) : (
            <ChevronRight size={14} className="text-white/25 shrink-0" />
          )}
        </div>
      </button>
      {hasItems && isOpen && (
        <div className="mt-2 rounded-2xl bg-[rgba(22,20,18,0.95)] backdrop-blur-md border border-white/[0.06] p-2 overflow-hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {pill.items.map(sub => (
              <button key={sub.label} onClick={() => onNavigate(sub.href)}
                className="relative h-[48px] rounded-xl overflow-hidden text-left group active:scale-[0.97]"
                style={{ WebkitTapHighlightColor: 'transparent', border: '1px solid rgba(255,255,255,0.06)' }}>
                <img src={sub.image || pill.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(0.2) saturate(0.6)' }} loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                <div className="relative z-10 flex items-center h-full px-2.5">
                  <span className="font-sans text-[11px] text-white/80 font-semibold leading-tight group-hover:text-ndfm-gold transition-colors">{sub.label}</span>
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
  const { user } = useAuth();
  const [openTile, setOpenTile] = useState(null);
  const [openHalfPill, setOpenHalfPill] = useState(null);
  const [devocionalTitle, setDevocionalTitle] = useState("");
  const userRole = user?.role || "user";

  useEffect(() => {
    base44.entities.Devocional.filter({ published: true }, "-created_date", 1)
      .then(res => { if (res.length > 0) setDevocionalTitle(res[0].title); })
      .catch(() => {});
  }, []);

  const handleNavigate = (href) => {
    setOpenTile(null);
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  const visibleTiles = TILES
    .filter(tile => !tile.leaderOnly || LEADER_ROLES.includes(userRole))
    .map(tile => {
      if (tile.items) {
        return { ...tile, items: tile.items.filter(item => !item.leaderOnly || LEADER_ROLES.includes(userRole)) };
      }
      return tile;
    });

  return (
    <section className="py-5 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <p className="font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3 px-1">ACCESO RÁPIDO</p>
      <div className="space-y-3">
        {visibleTiles.map(tile => (
          <TileItem
            key={tile.href}
            tile={tile}
            isOpen={openTile === tile.href}
            onToggle={() => setOpenTile(openTile === tile.href ? null : tile.href)}
            onNavigate={handleNavigate}
          />
        ))}

        {/* Half-width pill pairs at the bottom */}
        {HALF_PILL_PAIRS.map((pair, i) => (
          <div key={`half-${i}`} className="flex gap-3 items-start">
            {pair.map(pill => (
              <HalfPill key={pill.label} pill={pill} onNavigate={handleNavigate} devocionalTitle={devocionalTitle}
                isOpen={openHalfPill === pill.label}
                onToggle={() => setOpenHalfPill(openHalfPill === pill.label ? null : pill.label)} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}