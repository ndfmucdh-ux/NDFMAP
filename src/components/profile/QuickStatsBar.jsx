import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Award, Users, Clock, Send } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function QuickStatsBar({ user }) {
  const navigate = useNavigate();
  const [badges, setBadges] = useState([]);
  const [retosCompleted, setRetosCompleted] = useState(0);
  const [prayerCount, setPrayerCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    base44.entities.UserBadge.filter({ user_email: user.email }, "-created_date", 500).then(b => setBadges(b)).catch(() => {});
    base44.entities.RetoProgreso.filter({ user_email: user.email, status: "completado" }, "-created_date", 500).then(r => setRetosCompleted(r.length)).catch(() => {});
    base44.entities.PeticionOracion.filter({ created_by: user.email }, "-created_date", 500).then(p => setPrayerCount(p.length)).catch(() => {});
  }, [user]);

  const stats = [
    {
      label: "Logros Espirituales",
      value: badges.length > 0 ? (
        <div className="flex -space-x-1.5">
          {badges.slice(0, 3).map((b, i) => (
            <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-ndfm-gold/30 to-amber-500/20 border-2 border-[#1A1714] flex items-center justify-center text-[12px]">
              {b.badge_image_url || "🏆"}
            </div>
          ))}
          {badges.length > 3 && <span className="font-sans text-[9px] text-white/40 ml-2">+{badges.length - 3}</span>}
        </div>
      ) : <span className="text-white/30 text-[10px]">—</span>,
      icon: Award,
    },
    {
      label: "Retos Completados",
      value: <span className="font-serif font-black text-white text-[22px]">{retosCompleted}</span>,
      icon: Award,
    },
    {
      label: "Peticiones de Oración",
      value: <span className="font-serif font-black text-white text-[22px]">{prayerCount}</span>,
      icon: Clock,
    },
    {
      label: "Enviar Petición",
      value: null,
      icon: Send,
      action: () => navigate("/oracion"),
      isButton: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.05 }}
          onClick={s.action}
          className={`bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-center ${s.isButton ? "cursor-pointer hover:bg-ndfm-gold/10 hover:border-ndfm-gold/25 transition-all" : ""}`}
        >
          <p className="font-sans text-[8px] font-bold text-white/30 uppercase tracking-wider mb-2">{s.label}</p>
          {s.isButton ? (
            <div className="w-8 h-8 mx-auto rounded-full bg-ndfm-gold/20 flex items-center justify-center">
              <s.icon size={14} className="text-ndfm-gold" />
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[28px]">{s.value}</div>
          )}
        </motion.div>
      ))}
    </div>
  );
}