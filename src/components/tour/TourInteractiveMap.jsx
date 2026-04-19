import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedIcon from "../AnimatedIcon";

const MAP_ZONES = [
  { id: "welcome", stepIdx: 0, x: 50, y: 15, label: "Bienvenida" },
  { id: "profile", stepIdx: 1, x: 85, y: 25, label: "Mi Perfil" },
  { id: "biblia", stepIdx: 2, x: 15, y: 30, label: "Biblia" },
  { id: "devocionales", stepIdx: 3, x: 30, y: 50, label: "Devocionales" },
  { id: "comunidad", stepIdx: 4, x: 70, y: 45, label: "Chat" },
  { id: "casas", stepIdx: 5, x: 20, y: 70, label: "Casas de Vida" },
  { id: "oracion", stepIdx: 6, x: 50, y: 60, label: "Oración" },
  { id: "eventos", stepIdx: 7, x: 80, y: 65, label: "Eventos" },
  { id: "rutas", stepIdx: 8, x: 38, y: 82, label: "Rutas" },
  { id: "puntos", stepIdx: 9, x: 62, y: 82, label: "Puntos" },
  { id: "envivo", stepIdx: 10, x: 50, y: 92, label: "En Vivo" },
];

export default function TourInteractiveMap({ steps, currentStep, onSelect, completedSteps }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="relative w-full aspect-[4/3] bg-gradient-to-br from-ndfm-deeper via-ndfm-surface to-ndfm-deeper rounded-2xl border border-white/8 overflow-hidden">
      {/* Background grid pattern */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="mapgrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#D1AB5C" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mapgrid)" />
      </svg>

      {/* Connection lines between zones */}
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        {MAP_ZONES.slice(0, -1).map((zone, i) => {
          const next = MAP_ZONES[i + 1];
          const visited = completedSteps.includes(zone.stepIdx) && completedSteps.includes(next.stepIdx);
          return (
            <motion.line
              key={`line-${i}`}
              x1={`${zone.x}%`} y1={`${zone.y}%`}
              x2={`${next.x}%`} y2={`${next.y}%`}
              stroke={visited ? "#D1AB5C" : "rgba(255,255,255,0.06)"}
              strokeWidth={visited ? 2 : 1}
              strokeDasharray={visited ? "0" : "6 4"}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: i * 0.05 }}
            />
          );
        })}
      </svg>

      {/* Header */}
      <div className="absolute top-3 left-4 z-10">
        <p className="font-sans text-[9px] font-black text-ndfm-gold/60 uppercase tracking-[3px]">Mapa Interactivo</p>
      </div>

      {/* Map pins */}
      {MAP_ZONES.map((zone) => {
        const step = steps[zone.stepIdx];
        if (!step) return null;
        const Icon = step.icon;
        const isActive = zone.stepIdx === currentStep;
        const isVisited = completedSteps.includes(zone.stepIdx);
        const isHov = hovered === zone.id;

        return (
          <motion.button
            key={zone.id}
            onClick={() => onSelect(zone.stepIdx)}
            onMouseEnter={() => setHovered(zone.id)}
            onMouseLeave={() => setHovered(null)}
            className="absolute z-10 flex flex-col items-center gap-1 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: zone.stepIdx * 0.06, type: "spring", stiffness: 300 }}
          >
            {/* Ping ring for active */}
            {isActive && (
              <motion.div
                className="absolute w-12 h-12 rounded-full border-2 border-ndfm-gold/40"
                animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}

            <AnimatedIcon
              icon={Icon}
              size={isActive ? 14 : 11}
              containerSize={isActive ? "w-9 h-9" : "w-7 h-7"}
              rounded="rounded-full"
              gradient={isActive ? (step.color || "gold") : isVisited ? (step.color || "gold") : "from-white/8 to-white/4"}
              iconClassName={isActive || isVisited ? undefined : "text-white/30"}
              animate={isActive}
              border={isActive || isVisited}
            />

            {/* Label tooltip */}
            <AnimatePresence>
              {(isHov || isActive) && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.9 }}
                  className={`absolute top-full mt-1 whitespace-nowrap font-sans text-[9px] font-bold px-2 py-1 rounded-lg ${
                    isActive ? 'bg-ndfm-gold text-ndfm-dark' : 'bg-black/70 text-white/80'
                  }`}
                >
                  {zone.label}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}