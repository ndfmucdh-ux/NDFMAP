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
    base44.entities.UserBadge.filter({ user_email: user.email }).then(b => setBadges(b.length)).catch(() => {});
    base44.entities.RetoProgreso.filter({ user_email: user.email, status: "completado" }).then(r => setRetos(r.length)).catch(() => {});
    base44.entities.PeticionOracion.filter({ created_by: user.email }).then(p => setPrayers(p.length)).catch(() => {});
    base44.entities.UserFollow.filter({ following_email: user.email }).then(r => setFollowers(r.length)).catch(() => {});
    base44.entities.ProfileLike.filter({ profile_email: user.email }).then(r => setLikes(r.length)).catch(() => {});
    base44.entities.DevocionalFavorito.filter({ user_email: user.email }).then(d => setDevos(d.length)).catch(() => {});
  }, [user]);

  const faithRank = Math.floor((user?.points || user?.faith_points || 0) / 100) + 1;

  const stats = [
    { label: "Faith Rank", value: faithRank, icon: Zap, color: "from-amber-500/20 to-yellow-500/15", glow: "shadow-[0_0_25px_rgba(234,179,8,0.3)]" },
    { label: "Logros", value: badges, icon: Trophy, color: "from-purple-500/20 to-indigo-500/15", glow: "shadow-[0_0_25px_rgba(168,85,247,0.2)]" },
    { label: "Retos", value: retos, icon: Flame, color: "from-orange-500/20 to-rose-500/15", glow: "shadow-[0_0_25px_rgba(249,115,22,0.2)]" },
    { label: "Likes", value: likes, icon: Heart, color: "from-rose-500/20 to-pink-500/15", glow: "shadow-[0_0_25px_rgba(244,63,94,0.2)]" },
    { label: "Squad", value: followers, icon: Users, color: "from-emerald-500/20 to-teal-500/15", glow: "shadow-[0_0_25px_rgba(16,185,129,0.2)]" },
    { label: "Devocionales", value: devos, icon: BookOpen, color: "from-sky-500/20 to-cyan-500/15", glow: "shadow-[0_0_25px_rgba(14,165,233,0.2)]" },
  ];

  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1 + i * 0.06, type: "spring", stiffness: 180 }}
          whileHover={{ scale: 1.08, y: -4 }}
          className={`bg-gradient-to-br ${s.color} border border-white/[0.08] rounded-2xl p-3 text-center ${s.glow} hover:border-ndfm-gold/30 transition-all cursor-default`}
        >
          <s.icon size={18} className="text-ndfm-gold mx-auto mb-1.5" />
          <p className="font-sans font-black text-white text-[22px] leading-none">{s.value}</p>
          <p className="font-sans text-[8px] font-bold text-white/40 uppercase tracking-wider mt-1">{s.label}</p>
        </motion.div>
      ))}
    </div>
  );
}