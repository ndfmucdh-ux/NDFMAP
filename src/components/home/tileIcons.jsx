import { Footprints, Sprout, HeartHandshake, Users, CalendarDays, Coins, Globe, Network, MapPin, Radio, Music, Home, BookOpen, CalendarClock, Compass } from 'lucide-react';

/* Background graphic per home tile — semantically tied to the destination. */
export const TILE_ICONS = {
  'Próximos Pasos': Footprints,
  Crecer: Sprout,
  Conectar: HeartHandshake,
  Ministerios: Users,
  Vivir: CalendarDays,
  Sembrar: Coins,
  'Red Apostólica Despertar': Globe,
  'Red Apostólica FCD': Network,
  'Encuéntranos en Michigan': MapPin,
  'En Vivo': Radio,
  'Celebración Semanal': Music,
  'Casas de Vida': Home,
  'Plan de lectura': BookOpen,
  'Próximo encuentro': CalendarClock,
};

export const iconFor = (label) => TILE_ICONS[label] || Compass;

/* Shared gradient defs — render once per page so tiles can stroke with url(#metalGold). */
export function MetalGoldDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="metalGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8a7340" />
          <stop offset="35%" stopColor="#d1ab5c" />
          <stop offset="55%" stopColor="#f5e0ad" />
          <stop offset="80%" stopColor="#c69a3e" />
          <stop offset="100%" stopColor="#8a7340" />
        </linearGradient>
      </defs>
    </svg>
  );
}