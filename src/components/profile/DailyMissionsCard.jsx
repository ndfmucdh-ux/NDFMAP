import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Crosshair, CheckCircle2, Circle, Flame, BookOpen, Heart, MessageSquare, Users, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const DAILY_MISSIONS = [
  { id: "devocional", label: "Leer un devocional", icon: BookOpen, xp: 15, color: "text-sky-400", bg: "from-sky-500/20 to-blue-500/10", route: "/devocionales" },
  { id: "oracion", label: "Enviar una petición de oración", icon: Heart, xp: 10, color: "text-rose-400", bg: "from-rose-500/20 to-pink-500/10", route: "/oracion" },
  { id: "comunidad", label: "Enviar un mensaje", icon: MessageSquare, xp: 10, color: "text-emerald-400", bg: "from-emerald-500/20 to-teal-500/10", route: "/chat" },
  { id: "verso", label: "Leer la Biblia", icon: Star, xp: 15, color: "text-amber-400", bg: "from-amber-500/20 to-orange-500/10", route: "/biblia" },
  { id: "social", label: "Seguir a alguien nuevo", icon: Users, xp: 10, color: "text-indigo-400", bg: "from-indigo-500/20 to-purple-500/10", route: "/directorio" },
];

export default function DailyMissionsCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [completed, setCompleted] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    const email = user.email;

    Promise.all([
      base44.entities.DevocionalFavorito.filter({ user_email: email }, "-created_date", 1),
      base44.entities.PeticionOracion.filter({ created_by: email }, "-created_date", 1),
      base44.entities.MensajeChat.filter({ user_email: email }, "-created_date", 1),
      base44.entities.UserFollow.filter({ follower_email: email }, "-created_date", 1),
    ]).then(([devos, oraciones, msgs, follows]) => {
      const isToday = (item) => item?.created_date?.startsWith(today);
      setCompleted({
        devocional: devos.some(isToday),
        oracion: oraciones.some(isToday),
        comunidad: msgs.some(isToday),
        verso: false, // Can't easily check bible reads
        social: follows.some(isToday),
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const completedCount = Object.values(completed).filter(Boolean).length;
  const totalXp = DAILY_MISSIONS.reduce((sum, m) => sum + (completed[m.id] ? m.xp : 0), 0);
  const maxXp = DAILY_MISSIONS.reduce((sum, m) => sum + m.xp, 0);
  const progress = (completedCount / DAILY_MISSIONS.length) * 100;

  return (
    <div className="bg-gradient-to-br from-[#1E1920] via-[#1A1714] to-[#171411] border border-rose-500/15 rounded-[2rem] overflow-hidden shadow-[0_0_30px_rgba(244,63,94,0.08)]">
      {/* Header */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/30 to-amber-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.3)]"
            >
              <Crosshair size={18} className="text-rose-400" />
            </motion.div>
            <div>
              <h3 className="font-sans font-black text-white text-[15px]">Misiones Diarias</h3>
              <p className="font-sans text-[10px] text-white/35">{completedCount}/{DAILY_MISSIONS.length} completadas • +{totalXp} XP</p>
            </div>
          </div>
          {completedCount === DAILY_MISSIONS.length && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-ndfm-dark font-sans text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider shadow-gold"
            >
              ¡Todas! 🔥
            </motion.div>
          )}
        </div>

        {/* Progress bar */}
        <div className="relative h-3 bg-white/[0.05] rounded-full overflow-hidden mb-1">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
            className="h-full bg-gradient-to-r from-rose-500 via-fuchsia-500 via-amber-500 to-emerald-400 rounded-full shadow-[0_0_16px_rgba(244,63,94,0.4)]"
          />
          {/* Glow effect on progress tip */}
          {progress > 0 && progress < 100 && (
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute top-0 h-full w-2 bg-white/40 rounded-full blur-sm"
              style={{ left: `${progress - 1}%` }}
            />
          )}
        </div>
        <div className="flex justify-between">
          <span className="font-sans text-[8px] text-white/20">{totalXp} XP</span>
          <span className="font-sans text-[8px] text-white/20">{maxXp} XP</span>
        </div>
      </div>

      {/* Missions List */}
      <div className="px-5 pb-5 space-y-2">
        {DAILY_MISSIONS.map((m, i) => {
          const done = completed[m.id];
          return (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              onClick={() => !done && navigate(m.route)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                done
                  ? "bg-white/[0.03] border-white/[0.04] opacity-60"
                  : "bg-gradient-to-r " + m.bg + " border-white/[0.08] hover:border-white/15 active:scale-[0.98]"
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${done ? "bg-emerald-500/20" : "bg-white/[0.06]"}`}>
                {done ? <CheckCircle2 size={16} className="text-emerald-400" /> : <m.icon size={16} className={m.color} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-sans text-[12px] font-bold ${done ? "text-white/40 line-through" : "text-white/80"}`}>{m.label}</p>
              </div>
              <span className={`font-sans text-[10px] font-black px-2.5 py-1 rounded-full ${done ? "bg-emerald-500/10 text-emerald-400" : "bg-white/[0.06] text-white/40"}`}>
                +{m.xp} XP
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}