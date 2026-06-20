import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Map, BookOpen, Heart, Users, Trophy, Lock, CheckCircle, ChevronRight, Flame, Droplets, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const LEVELS = [
  { name: "Semilla", order: 0, minPts: 0, color: "from-emerald-600 to-emerald-400", icon: "🌱", desc: "Primeros pasos en la fe" },
  { name: "Raíz", order: 1, minPts: 100, color: "from-sky-600 to-sky-400", icon: "🌿", desc: "Echando raíces profundas" },
  { name: "Brote", order: 2, minPts: 300, color: "from-amber-600 to-amber-400", icon: "🌾", desc: "Creciendo en el Espíritu" },
  { name: "Árbol", order: 3, minPts: 600, color: "from-purple-600 to-purple-400", icon: "🌳", desc: "Dando sombra a otros" },
  { name: "Fruto", order: 4, minPts: 1000, color: "from-ndfm-gold-deep to-ndfm-gold", icon: "🍇", desc: "Multiplicando el Reino" },
];

const DAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

function ScoreRing({ score, maxScore, size = 72, strokeWidth = 6 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(score / maxScore, 1);
  const offset = circumference * (1 - pct);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="url(#scoreGrad)" strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D1AB5C" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif font-black text-white text-[20px] leading-none">{score}</span>
        <span className="font-sans text-[7px] text-white/40 uppercase tracking-wider">pts</span>
      </div>
    </div>
  );
}

export default function GrowthProgressBars({ user }) {
  const navigate = useNavigate();
  const [rutas, setRutas] = useState([]);
  const [progresos, setProgresos] = useState([]);
  const [milestones, setMilestones] = useState({ devocionales: 0, casaClases: 0, voluntariado: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      base44.entities.RutaAprendizaje.list("-created_date", 50),
      base44.entities.RutaProgreso.filter({ user_email: user.email }, "-created_date", 50),
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }, "-created_date", 500),
      base44.entities.CasaQuizResponse.filter({ user_email: user.email }, "-created_date", 500),
      base44.entities.TurnoVoluntario.filter({ volunteer_email: user.email }, "-created_date", 500),
    ]).then(([r, p, devFavs, quizzes, turnos]) => {
      setRutas(r);
      setProgresos(p);
      setMilestones({ devocionales: devFavs.length, casaClases: quizzes.length, voluntariado: turnos.length });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const points = user?.points || 0;
  const streak = user?.streak || 0;
  const currentLevel = LEVELS.reduce((acc, l) => points >= l.minPts ? l : acc, LEVELS[0]);
  const nextLevel = LEVELS.find(l => l.order === currentLevel.order + 1);
  const progressToNext = nextLevel ? Math.min(100, ((points - currentLevel.minPts) / (nextLevel.minPts - currentLevel.minPts)) * 100) : 100;

  // Build day-of-week activity bubbles based on streak
  const today = new Date().getDay(); // 0=Sun
  const dayIndex = today === 0 ? 6 : today - 1; // convert to Mon=0
  const dayBubbles = DAYS.map((d, i) => {
    const isToday = i === dayIndex;
    const isPast = i < dayIndex;
    const isActive = isPast && i >= Math.max(0, dayIndex - streak);
    return { label: d, isToday, isActive, isPast };
  });

  if (loading) return <div className="flex justify-center p-6"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      {/* ═══ Week Tracker + Score ═══ */}
      <div className="bg-[#1E1B17] border border-white/[0.06] rounded-[1.5rem] p-5 lg:p-6">
        {/* Day bubbles row */}
        <div className="flex items-center justify-between mb-5">
          {dayBubbles.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span className="font-sans text-[10px] text-white/40 font-medium">{d.label}</span>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                d.isToday 
                  ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_0_16px_rgba(245,158,11,0.4)]" 
                  : d.isActive
                    ? "bg-ndfm-gold/25 border border-ndfm-gold/40"
                    : "bg-white/[0.04] border border-white/[0.06]"
              }`}>
                {d.isToday ? (
                  <Flame size={14} className="text-ndfm-dark" />
                ) : d.isActive ? (
                  <CheckCircle size={13} className="text-ndfm-gold" />
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {/* Score card */}
        <div className="bg-gradient-to-r from-[#1A2A1E]/80 to-[#1A2518]/60 border border-emerald-500/15 rounded-2xl p-4 flex items-center gap-4">
          <ScoreRing score={points} maxScore={nextLevel?.minPts || 1000} />
          <div className="flex-1">
            <p className="font-sans text-[13px] font-bold text-white mb-0.5">
              {streak >= 3 ? "¡Vas increíble! 🔥" : streak >= 1 ? "¡Sigue así!" : "¡Empieza tu racha!"}
            </p>
            <p className="font-sans text-[11px] text-white/50">
              {streak > 0 ? `${streak} días de racha · ` : ""}Nivel {currentLevel.icon} {currentLevel.name}
            </p>
          </div>
        </div>
      </div>

      {/* ═══ Performance Bar ═══ */}
      {nextLevel && (
        <div className="bg-[#1E1B17] border border-white/[0.06] rounded-[1.5rem] p-5 lg:p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="font-sans text-[13px] font-bold text-white/80">Rendimiento</span>
            <div className="flex items-center gap-2">
              <span className="font-sans text-[12px] font-bold text-ndfm-gold">{Math.round(progressToNext)}%</span>
              {progressToNext > 50 && <span className="font-sans text-[10px] text-emerald-400">↑</span>}
            </div>
          </div>
          {/* Dotted progress bar */}
          <div className="flex items-center gap-[3px] mb-4">
            {Array.from({ length: 30 }).map((_, i) => {
              const filled = i < Math.round(progressToNext / 100 * 30);
              return (
                <div key={i} className={`h-2 flex-1 rounded-full transition-all ${filled ? "bg-ndfm-gold" : "bg-white/[0.06]"}`} />
              );
            })}
          </div>
          <div className="flex justify-between">
            {["Bajo", "", "Medio", "", "Alto"].map((label, i) => (
              <span key={i} className="font-sans text-[8px] text-white/30 uppercase">{label}</span>
            ))}
          </div>
        </div>
      )}

      {/* ═══ Stats Grid ═══ */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: <BookOpen size={18} />, value: milestones.devocionales, label: "Devocionales", color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/15" },
          { icon: <Trophy size={18} />, value: milestones.casaClases, label: "Quizzes", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/15" },
          { icon: <Heart size={18} />, value: milestones.voluntariado, label: "Servicio", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/15" },
        ].map(stat => (
          <div key={stat.label} className={`${stat.bg} border rounded-2xl p-4 text-center`}>
            <div className={`${stat.color} mx-auto mb-2`}>{stat.icon}</div>
            <p className="font-serif font-black text-white text-[22px] leading-none">{stat.value}</p>
            <p className="font-sans text-[9px] text-white/40 uppercase mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ═══ Level Roadmap ═══ */}
      <div className="bg-[#1E1B17] border border-white/[0.06] rounded-[1.5rem] p-5">
        <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider font-bold mb-4">Tu Camino de Fe</p>
        <div className="flex items-center justify-between">
          {LEVELS.map((l, i) => {
            const unlocked = points >= l.minPts;
            return (
              <div key={l.name} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center text-[20px] border-2 transition-all ${
                    unlocked ? "border-ndfm-gold/60 bg-ndfm-gold/15 shadow-[0_0_12px_rgba(209,171,92,0.2)]" : "border-white/10 bg-white/[0.03]"
                  }`}>
                    {unlocked ? l.icon : <Lock size={12} className="text-white/20" />}
                  </div>
                  <span className={`font-sans text-[8px] mt-1.5 ${unlocked ? "text-white/60" : "text-white/20"}`}>{l.name}</span>
                </div>
                {i < LEVELS.length - 1 && <div className={`w-4 sm:w-6 h-[2px] mx-0.5 rounded-full ${points >= LEVELS[i + 1].minPts ? "bg-ndfm-gold/60" : "bg-white/[0.06]"}`} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══ Active Rutas ═══ */}
      {progresos.length > 0 && (
        <div className="bg-[#1E1B17] border border-white/[0.06] rounded-[1.5rem] p-5">
          <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider font-bold mb-3">Rutas Activas</p>
          <div className="space-y-2.5">
            {progresos.slice(0, 4).map(p => {
              const ruta = rutas.find(r => r.id === p.ruta_id);
              if (!ruta) return null;
              const pct = ruta.steps?.length > 0 ? Math.round((p.completed_steps.length / ruta.steps.length) * 100) : 0;
              return (
                <button key={p.id} onClick={() => navigate("/rutas")} className="w-full flex items-center gap-3 bg-white/[0.02] border border-white/[0.06] rounded-xl p-3 hover:border-ndfm-gold/20 transition-all text-left active:scale-[0.98]">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${pct === 100 ? "bg-emerald-500/15" : "bg-ndfm-gold/10"}`}>
                    {pct === 100 ? <CheckCircle size={16} className="text-emerald-400" /> : <Map size={16} className="text-ndfm-gold" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-bold text-[12px] text-white truncate">{ruta.title}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${pct === 100 ? "bg-emerald-500" : "bg-ndfm-gold"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-sans text-[9px] text-white/40 font-bold">{pct}%</span>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-white/15" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}