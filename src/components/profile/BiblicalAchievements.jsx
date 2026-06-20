import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion } from "framer-motion";
import { Trophy, Edit2, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BADGE_COLORS = [
  "from-amber-500/25 to-orange-500/15 border-amber-500/30 shadow-[0_0_18px_rgba(245,158,11,0.3)]",
  "from-purple-500/25 to-indigo-500/15 border-purple-500/30 shadow-[0_0_18px_rgba(168,85,247,0.3)]",
  "from-emerald-500/25 to-teal-500/15 border-emerald-500/30 shadow-[0_0_18px_rgba(16,185,129,0.3)]",
  "from-rose-500/25 to-pink-500/15 border-rose-500/30 shadow-[0_0_18px_rgba(244,63,94,0.3)]",
  "from-sky-500/25 to-cyan-500/15 border-sky-500/30 shadow-[0_0_18px_rgba(14,165,233,0.3)]",
  "from-fuchsia-500/25 to-violet-500/15 border-fuchsia-500/30 shadow-[0_0_18px_rgba(217,70,239,0.3)]",
];

export default function BiblicalAchievements({ userEmail }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  const [badges, setBadges] = useState([]);
  const [allBadges, setAllBadges] = useState([]);

  useEffect(() => {
    if (!userEmail) return;
    base44.entities.UserBadge.filter({ user_email: userEmail }, "-created_date", 500).then(ub => {
      base44.entities.Badge.list("-created_date", 200).then(all => {
        const earned = all.filter(b => ub.some(u => u.badge_id === b.id));
        const locked = all.filter(b => !ub.some(u => u.badge_id === b.id));
        setBadges(earned);
        setAllBadges(locked);
      });
    }).catch(() => {});
  }, [userEmail]);

  if (badges.length === 0 && allBadges.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border border-purple-500/15 rounded-[2rem] p-5 lg:p-6 shadow-[0_0_30px_rgba(168,85,247,0.08)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-sans text-[11px] font-black text-purple-400 uppercase tracking-[3px] flex items-center gap-2">
          <Trophy size={16} className="text-amber-400" /> Logros Bíblicos
        </h3>
        {isAdmin && (
          <button onClick={() => navigate("/admin/centro")} className="flex items-center gap-1 bg-purple-500/15 border border-purple-500/25 text-purple-300 font-sans text-[9px] font-bold px-3 py-1.5 rounded-full hover:bg-purple-500/25 transition-all">
            <Edit2 size={10} /> Gestionar
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {badges.map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.06, type: "spring" }}
            whileHover={{ scale: 1.15 }}
            className={`bg-gradient-to-br ${BADGE_COLORS[i % BADGE_COLORS.length]} border px-4 py-2.5 rounded-2xl flex items-center gap-2 cursor-default`}
          >
            <span className="text-[18px]">{b.image_url || "🏆"}</span>
            <span className="font-sans text-[11px] font-bold text-white">{b.name}</span>
          </motion.div>
        ))}
        {allBadges.slice(0, 4).map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            className="bg-white/[0.03] border border-white/[0.08] px-4 py-2.5 rounded-2xl flex items-center gap-2 cursor-default"
          >
            <span className="text-[18px] grayscale">{b.image_url || "🔒"}</span>
            <span className="font-sans text-[11px] font-bold text-white/40">{b.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}