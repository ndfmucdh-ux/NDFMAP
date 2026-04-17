import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Map, BookOpen, Heart, Users, Trophy, Lock, CheckCircle, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const LEVELS = [
  { name: "Semilla", order: 0, minPts: 0, color: "from-emerald-600 to-emerald-400", icon: "🌱", desc: "Primeros pasos en la fe" },
  { name: "Raíz", order: 1, minPts: 100, color: "from-sky-600 to-sky-400", icon: "🌿", desc: "Echando raíces profundas" },
  { name: "Brote", order: 2, minPts: 300, color: "from-amber-600 to-amber-400", icon: "🌾", desc: "Creciendo en el Espíritu" },
  { name: "Árbol", order: 3, minPts: 600, color: "from-purple-600 to-purple-400", icon: "🌳", desc: "Dando sombra a otros" },
  { name: "Fruto", order: 4, minPts: 1000, color: "from-ndfm-gold-deep to-ndfm-gold", icon: "🍇", desc: "Multiplicando el Reino" },
];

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
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }),
      base44.entities.CasaQuizResponse.filter({ user_email: user.email }),
      base44.entities.TurnoVoluntario.filter({ volunteer_email: user.email }),
    ]).then(([r, p, devFavs, quizzes, turnos]) => {
      setRutas(r);
      setProgresos(p);
      setMilestones({
        devocionales: devFavs.length,
        casaClases: quizzes.length,
        voluntariado: turnos.length,
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const points = user?.points || 0;
  const currentLevel = LEVELS.reduce((acc, l) => points >= l.minPts ? l : acc, LEVELS[0]);
  const nextLevel = LEVELS.find(l => l.order === currentLevel.order + 1);
  const progressToNext = nextLevel ? Math.min(100, ((points - currentLevel.minPts) / (nextLevel.minPts - currentLevel.minPts)) * 100) : 100;

  const totalSteps = rutas.reduce((s, r) => s + (r.steps?.length || 0), 0);
  const completedSteps = progresos.reduce((s, p) => s + (p.completed_steps?.length || 0), 0);
  const overallPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  if (loading) return <div className="flex justify-center p-6"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.2)] rounded-3xl p-6 lg:p-8 shadow-2xl">
      <h3 className="font-serif font-black text-white text-[20px] mb-2 flex items-center gap-3">
        <Map size={20} className="text-ndfm-gold" /> Mi Camino de Fe
      </h3>
      <p className="font-sans text-[12px] text-white/40 mb-6">Tu nivel se desbloquea al completar hitos de clases, devocionales y servicio.</p>

      {/* Current Level Badge */}
      <div className="bg-black/30 border border-white/10 rounded-2xl p-5 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-ndfm-gold/30 to-ndfm-gold/5 flex items-center justify-center text-[32px] shrink-0 shadow-lg border border-ndfm-gold/20">
          {currentLevel.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-sans text-[10px] text-ndfm-gold uppercase tracking-[2px] font-bold mb-1">NIVEL ACTUAL</p>
          <h4 className="font-serif font-black text-white text-[22px]">{currentLevel.name}</h4>
          <p className="font-sans text-[11px] text-white/40">{currentLevel.desc}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-serif font-black text-ndfm-gold text-[28px]">{points}</p>
          <p className="font-sans text-[9px] text-white/30 uppercase">Puntos</p>
        </div>
      </div>

      {/* Progress to next level */}
      {nextLevel && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="font-sans text-[11px] text-white/50">Progreso al nivel {nextLevel.icon} {nextLevel.name}</span>
            <span className="font-sans text-[11px] text-ndfm-gold font-bold">{points}/{nextLevel.minPts} pts</span>
          </div>
          <div className="relative h-3 bg-white/10 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progressToNext}%` }} transition={{ duration: 1.2 }} className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${nextLevel.color}`} />
          </div>
        </div>
      )}

      {/* Level roadmap */}
      <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
        {LEVELS.map((l, i) => {
          const unlocked = points >= l.minPts;
          return (
            <div key={l.name} className="flex items-center">
              <div className={`flex flex-col items-center px-2 ${unlocked ? "opacity-100" : "opacity-40"}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[18px] border-2 ${unlocked ? "border-ndfm-gold bg-ndfm-gold/20" : "border-white/20 bg-white/5"}`}>
                  {unlocked ? l.icon : <Lock size={14} />}
                </div>
                <span className="font-sans text-[8px] text-white/50 mt-1 whitespace-nowrap">{l.name}</span>
              </div>
              {i < LEVELS.length - 1 && <div className={`w-6 h-0.5 ${points >= LEVELS[i + 1].minPts ? "bg-ndfm-gold" : "bg-white/10"}`} />}
            </div>
          );
        })}
      </div>

      {/* Milestone grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-black/20 border border-white/8 rounded-xl p-3 text-center">
          <BookOpen size={16} className="text-emerald-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[18px]">{milestones.devocionales}</p>
          <p className="font-sans text-[8px] text-white/40 uppercase">Devocionales</p>
        </div>
        <div className="bg-black/20 border border-white/8 rounded-xl p-3 text-center">
          <Trophy size={16} className="text-sky-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[18px]">{milestones.casaClases}</p>
          <p className="font-sans text-[8px] text-white/40 uppercase">Quizzes</p>
        </div>
        <div className="bg-black/20 border border-white/8 rounded-xl p-3 text-center">
          <Heart size={16} className="text-rose-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[18px]">{milestones.voluntariado}</p>
          <p className="font-sans text-[8px] text-white/40 uppercase">Turnos</p>
        </div>
      </div>

      {/* Active rutas progress */}
      {progresos.length > 0 && (
        <div className="space-y-3">
          <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider font-bold">Rutas Activas</p>
          {progresos.slice(0, 4).map(p => {
            const ruta = rutas.find(r => r.id === p.ruta_id);
            if (!ruta) return null;
            const pct = ruta.steps?.length > 0 ? Math.round((p.completed_steps.length / ruta.steps.length) * 100) : 0;
            return (
              <button key={p.id} onClick={() => navigate("/rutas")} className="w-full flex items-center gap-3 bg-white/[0.03] border border-white/8 rounded-xl p-3 hover:border-ndfm-gold/30 transition-colors text-left">
                <div className="w-10 h-10 rounded-xl bg-ndfm-gold/10 flex items-center justify-center shrink-0">
                  {pct === 100 ? <CheckCircle size={16} className="text-green-400" /> : <Map size={16} className="text-ndfm-gold" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans font-bold text-[12px] text-white truncate">{ruta.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${pct === 100 ? "bg-green-500" : "bg-ndfm-gold"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-sans text-[9px] text-white/40 font-bold">{pct}%</span>
                  </div>
                </div>
                <ChevronRight size={14} className="text-white/20" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}