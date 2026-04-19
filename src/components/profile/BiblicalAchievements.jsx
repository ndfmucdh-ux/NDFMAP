import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";

export default function BiblicalAchievements({ userEmail }) {
  const [badges, setBadges] = useState([]);
  const [allBadges, setAllBadges] = useState([]);

  useEffect(() => {
    if (!userEmail) return;
    base44.entities.UserBadge.filter({ user_email: userEmail }).then(ub => {
      base44.entities.Badge.list().then(all => {
        const earned = all.filter(b => ub.some(u => u.badge_id === b.id));
        const locked = all.filter(b => !ub.some(u => u.badge_id === b.id));
        setBadges(earned);
        setAllBadges(locked);
      });
    }).catch(() => {});
  }, [userEmail]);

  if (badges.length === 0 && allBadges.length === 0) return null;

  return (
    <div className="bg-[#1E1B17] border border-white/[0.06] rounded-[1.5rem] p-5 lg:p-6">
      <h3 className="font-sans text-[11px] font-black text-ndfm-gold uppercase tracking-[3px] mb-4 flex items-center gap-2">
        <Trophy size={16} /> Logros Bíblicos
      </h3>
      <div className="flex flex-wrap gap-3">
        {badges.map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.06, type: "spring" }}
            whileHover={{ scale: 1.15, boxShadow: "0 0 25px rgba(234, 179, 8, 0.6)" }}
            className="bg-ndfm-surface border border-ndfm-gold/30 px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-[0_0_15px_rgba(209,171,92,0.2)] cursor-default"
          >
            <span className="text-[18px]">{b.image_url || "🏆"}</span>
            <span className="font-sans text-[11px] font-bold text-white">{b.name}</span>
          </motion.div>
        ))}
        {allBadges.slice(0, 4).map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            className="bg-white/[0.03] border border-white/[0.06] px-4 py-2.5 rounded-2xl flex items-center gap-2 cursor-default"
          >
            <span className="text-[18px] grayscale">{b.image_url || "🔒"}</span>
            <span className="font-sans text-[11px] font-bold text-white/40">{b.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}