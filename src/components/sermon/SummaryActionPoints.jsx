import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Flame, Trophy, Target, BookOpen, MessageCircle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function SummaryActionPoints({ sermon }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    base44.entities.RetoEspiritual.filter({ active: true })
      .then(res => setChallenges(res.slice(0, 2)))
      .catch(() => {});
  }, []);

  const actions = [
    {
      icon: Target,
      label: "Tomar un Reto Espiritual",
      desc: "Aplica este mensaje con un reto de 21 días",
      color: "from-orange-500/15 to-orange-500/5",
      border: "border-orange-500/20 hover:border-orange-500/40",
      iconColor: "text-orange-400",
      onClick: () => { navigate("/retos"); window.scrollTo(0, 0); },
    },
    {
      icon: BookOpen,
      label: "Devocional Relacionado",
      desc: "Profundiza en los devocionales de esta serie",
      color: "from-ndfm-gold/15 to-ndfm-gold/5",
      border: "border-ndfm-gold/20 hover:border-ndfm-gold/40",
      iconColor: "text-ndfm-gold",
      onClick: () => { navigate("/devocionales"); window.scrollTo(0, 0); },
    },
    {
      icon: MessageCircle,
      label: "Compartir en la Comunidad",
      desc: "Publica tu reflexión en el Muro de Fe",
      color: "from-blue-500/15 to-blue-500/5",
      border: "border-blue-500/20 hover:border-blue-500/40",
      iconColor: "text-blue-400",
      onClick: () => { navigate("/muro-de-fe"); window.scrollTo(0, 0); },
    },
    {
      icon: Trophy,
      label: "Ver Mis Insignias",
      desc: "Revisa tu progreso y logros espirituales",
      color: "from-purple-500/15 to-purple-500/5",
      border: "border-purple-500/20 hover:border-purple-500/40",
      iconColor: "text-purple-400",
      onClick: () => { navigate("/perfil"); window.scrollTo(0, 0); },
    },
  ];

  return (
    <div className="mt-8 pt-6 border-t border-white/8">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <Flame size={16} className="text-orange-400" />
        <h4 className="font-sans text-[13px] font-black text-white tracking-wide uppercase">
          Próximos Pasos
        </h4>
      </div>

      {/* Action cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {actions.map((a, i) => (
          <motion.button
            key={a.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.3 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={a.onClick}
            className={`text-left p-4 rounded-2xl bg-gradient-to-b ${a.color} border ${a.border} transition-all duration-200 group`}
          >
            <a.icon size={18} className={`${a.iconColor} mb-2`} />
            <p className="font-sans text-[11px] font-bold text-white leading-tight mb-0.5">{a.label}</p>
            <p className="font-sans text-[9px] text-white/40 leading-snug">{a.desc}</p>
          </motion.button>
        ))}
      </div>

      {/* Related challenges */}
      {challenges.length > 0 && (
        <div className="space-y-3">
          <p className="font-sans text-[10px] font-bold text-white/40 tracking-[2px] uppercase">Retos Activos</p>
          {challenges.map((c, i) => (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { navigate("/retos"); window.scrollTo(0, 0); }}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/8 hover:border-ndfm-gold/30 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-ndfm-gold/10 flex items-center justify-center shrink-0">
                <Target size={16} className="text-orange-400" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-sans text-[12px] font-bold text-white leading-tight group-hover:text-ndfm-gold transition-colors">{c.title}</p>
                <p className="font-sans text-[9px] text-white/35">{c.duration_days} días · {c.level} · +{c.points_reward} pts</p>
              </div>
              <ArrowRight size={14} className="text-white/20 group-hover:text-ndfm-gold transition-colors" />
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}