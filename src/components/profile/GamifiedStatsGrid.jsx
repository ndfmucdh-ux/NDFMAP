import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Trophy, Flame, Heart, Users, BookOpen, Zap } from "lucide-react";

export default function GamifiedStatsGrid({ user }) {
  const [badges, setBadges] = useState(0);
  const [retos, setRetos] = useState(0);
  const [prayers, setPrayers] = useState(0);
  const [followers, setFollowers] = useState(0);
  const [likes, setLikes] = useState(0);
  const [devos, setDevos] = useState(0);

  useEffect(() => {
    if (!user) return;
    base44.entities.UserBadge.filter({ user_email: user.email }, "-created_date", 500).then(b => setBadges(b.length)).catch(() => {});
    base44.entities.RetoProgreso.filter({ user_email: user.email, status: "completado" }, "-created_date", 500).then(r => setRetos(r.length)).catch(() => {});
    base44.entities.PeticionOracion.filter({ created_by: user.email }, "-created_date", 500).then(p => setPrayers(p.length)).catch(() => {});
    base44.entities.UserFollow.filter({ following_email: user.email }, "-created_date", 1000).then(r => setFollowers(r.length)).catch(() => {});
    base44.entities.ProfileLike.filter({ profile_email: user.email }, "-created_date", 1000).then(r => setLikes(r.length)).catch(() => {});
    base44.entities.DevocionalFavorito.filter({ user_email: user.email }, "-created_date", 500).then(d => setDevos(d.length)).catch(() => {});
  }, [user]);

  const faithRank = Math.floor((user?.points || user?.faith_points || 0) / 100) + 1;

  const stats = [
    { label: "Faith Rank", value: faithRank, icon: Zap, iconColor: "text-amber-400", color: "from-amber-500/25 to-yellow-600/15", border: "border-amber-500/25", glow: "shadow-[0_0_25px_rgba(234,179,8,0.3)]" },
    { label: "Logros", value: badges, icon: Trophy, iconColor: "text-purple-400", color: "from-purple-500/25 to-fuchsia-500/15", border: "border-purple-500/25", glow: "shadow-[0_0_25px_rgba(168,85,247,0.25)]" },
    { label: "Retos", value: retos, icon: Flame, iconColor: "text-orange-400", color: "from-orange-500/25 to-red-500/15", border: "border-orange-500/25", glow: "shadow-[0_0_25px_rgba(249,115,22,0.25)]" },
    { label: "Likes", value: likes, icon: Heart, iconColor: "text-rose-400", color: "from-rose-500/25 to-pink-500/15", border: "border-rose-500/25", glow: "shadow-[0_0_25px_rgba(244,63,94,0.25)]" },
    { label: "Squad", value: followers, icon: Users, iconColor: "text-emerald-400", color: "from-emerald-500/25 to-teal-500/15", border: "border-emerald-500/25", glow: "shadow-[0_0_25px_rgba(16,185,129,0.25)]" },
    { label: "Devocionales", value: devos, icon: BookOpen, iconColor: "text-sky-400", color: "from-sky-500/25 to-cyan-500/15", border: "border-sky-500/25", glow: "shadow-[0_0_25px_rgba(14,165,233,0.25)]" },
  ];

  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1 + i * 0.06, type: "spring", stiffness: 180 }}
          whileHover={{ scale: 1.1, y: -6 }}
          className={`relative overflow-hidden bg-gradient-to-br ${s.color} border ${s.border} rounded-2xl p-3 text-center ${s.glow} hover:shadow-xl transition-all cursor-default group`}
        >
          {/* Animated shimmer */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
            <div className="absolute top-0 -left-full w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 group-hover:left-[150%] transition-all duration-1000" />
          </div>
          <s.icon size={20} className={`${s.iconColor} mx-auto mb-1.5 drop-shadow-lg relative z-10`} />
          <p className="font-sans font-black text-white text-[22px] leading-none relative z-10">{s.value}</p>
          <p className="font-sans text-[8px] font-bold text-white/45 uppercase tracking-wider mt-1 relative z-10">{s.label}</p>
        </motion.div>
      ))}
    </div>
  );
}