import { Award } from "lucide-react";

const BADGE_SETS = {
  kids: [
    { emoji: "⚔️", label: "Guerrero Fiel", unlockDays: 7 },
    { emoji: "📖", label: "Lector Valiente", unlockDays: 14 },
    { emoji: "🏆", label: "Campeón de Fe", unlockDays: 30 },
  ],
  youth: [
    { emoji: "🔥", label: "Hijo Fiel", unlockDays: 7 },
    { emoji: "🛡️", label: "Guerrero de Oración", unlockDays: 14 },
    { emoji: "⚡", label: "Discípulo Valiente", unlockDays: 30 },
  ],
  women: [
    { emoji: "👑", label: "Corona de Gracia", unlockDays: 7 },
    { emoji: "💎", label: "Mujer Virtuosa", unlockDays: 14 },
    { emoji: "🌸", label: "Hija Amada", unlockDays: 30 },
  ],
  men: [
    { emoji: "🛡️", label: "Escudo de Fe", unlockDays: 7 },
    { emoji: "⚔️", label: "Guerrero del Padre", unlockDays: 14 },
    { emoji: "🦁", label: "León de Judá", unlockDays: 30 },
  ],
};

export default function MinistryBadges({ ministryType = "youth" }) {
  const badges = BADGE_SETS[ministryType] || BADGE_SETS.youth;
  const streakKey = `streak_${ministryType}`;
  const streak = parseInt(localStorage.getItem(streakKey) || "0", 10);

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Award size={14} className="text-ndfm-gold" />
        <h3 className="font-sans text-[10px] font-black text-white/35 uppercase tracking-[3px]">Insignias</h3>
      </div>
      <div className="flex gap-3">
        {badges.map(b => {
          const unlocked = streak >= b.unlockDays;
          return (
            <div
              key={b.label}
              className={`flex-1 flex flex-col items-center gap-1.5 py-4 rounded-2xl border transition-all ${
                unlocked
                  ? "bg-ndfm-gold/10 border-ndfm-gold/30"
                  : "bg-white/[0.03] border-white/[0.06] opacity-40"
              }`}
            >
              <span className="text-2xl">{b.emoji}</span>
              <span className="font-sans text-[9px] font-bold text-white/60 text-center leading-tight px-1">{b.label}</span>
              {!unlocked && <span className="font-sans text-[8px] text-white/30">{b.unlockDays}d</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}