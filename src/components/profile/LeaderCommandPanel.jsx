import { motion } from "framer-motion";
import { Shield, Terminal, BarChart3, Users, Heart, Cpu, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ADMIN_ACTIONS = [
  { icon: Terminal, label: "Centro de Comando", route: "/admin/centro", color: "from-ndfm-gold to-amber-600", adminOnly: true },
  { icon: BarChart3, label: "Métricas Globales", route: "/admin/reportes", color: "from-indigo-500 to-purple-600", adminOnly: true },
  { icon: Users, label: "Gestionar Voluntarios", route: "/panel-voluntarios", color: "from-emerald-500 to-teal-600" },
];

const ROLE_ACTIONS = {
  group_leader: { label: "Mi Panel de Líder", route: "/admin/centro", icon: Shield },
  casa_vida_leader: { label: "Mi Casa de Vida", route: "/casa-dashboard", icon: Shield },
  mentor: { label: "Panel de Mentoría", route: "/ministerio-mentores", icon: Heart },
  pastoral_care: { label: "Cuidado Pastoral", route: "/admin/centro?tab=pastoral", icon: Heart },
};

export default function LeaderCommandPanel({ user }) {
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin" || user?.role === "master_admin";
  const roleAction = ROLE_ACTIONS[user?.role];
  const actions = isAdmin ? ADMIN_ACTIONS : ADMIN_ACTIONS.filter(a => !a.adminOnly);

  return (
    <div className="relative bg-gradient-to-br from-[#1A1520] via-[#1E1B17] to-[#171411] border border-ndfm-gold/25 rounded-[2rem] overflow-hidden shadow-[0_0_40px_rgba(209,171,92,0.12)]">
      {/* Decorative grid overlay */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(rgba(209,171,92,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(209,171,92,0.5) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
      
      {/* Top accent bar */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />
      
      <div className="relative z-10 p-5 lg:p-6">
        <div className="flex items-center gap-3 mb-5">
          <motion.div
            animate={{ boxShadow: ["0 0 15px rgba(209,171,92,0.2)", "0 0 30px rgba(209,171,92,0.4)", "0 0 15px rgba(209,171,92,0.2)"] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-ndfm-gold/30 to-amber-600/20 flex items-center justify-center border border-ndfm-gold/30"
          >
            <Cpu size={20} className="text-ndfm-gold" />
          </motion.div>
          <div>
            <h3 className="font-sans font-black text-white text-[16px] flex items-center gap-2">
              Command Center
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </h3>
            <p className="font-sans text-[10px] text-ndfm-gold/60 font-bold uppercase tracking-wider">
              {{ master_admin: "Master Admin", admin: "Administrador", group_leader: "Líder de Grupo", casa_vida_leader: "Líder Casa de Vida", mentor: "Mentor", pastoral_care: "Cuidado Pastoral" }[user?.role] || "Líder"} • NDFM
            </p>
          </div>
        </div>

        {/* Role-specific primary action */}
        {roleAction && !isAdmin && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(roleAction.route)}
            className="w-full mb-4 flex items-center gap-3 bg-gradient-to-r from-ndfm-gold/15 to-amber-500/10 border border-ndfm-gold/25 rounded-xl p-4 hover:from-ndfm-gold/20 transition-all group"
          >
            <roleAction.icon size={20} className="text-ndfm-gold" />
            <span className="font-sans font-bold text-[13px] text-white flex-1 text-left">{roleAction.label}</span>
            <ChevronRight size={16} className="text-ndfm-gold/50 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        )}

        {/* Action grid */}
        <div className="grid grid-cols-3 gap-2.5">
          {actions.map((a, i) => (
            <motion.button
              key={a.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              whileTap={{ scale: 0.93 }}
              whileHover={{ y: -2 }}
              onClick={() => navigate(a.route)}
              className="flex flex-col items-center gap-2 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-ndfm-gold/20 hover:bg-white/[0.05] transition-all group"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow`}>
                <a.icon size={16} className="text-white" />
              </div>
              <span className="font-sans text-[9px] font-bold text-white/50 text-center leading-tight group-hover:text-white/70 transition-colors">{a.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}