import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Trophy, Crown, Medal, Star, Flame, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const RANK_ICONS = [Crown, Trophy, Medal];
const RANK_COLORS = ["text-yellow-400", "text-slate-300", "text-amber-600"];
const RANK_BG = ["bg-yellow-400/15 border-yellow-400/30", "bg-slate-300/10 border-slate-300/20", "bg-amber-600/10 border-amber-600/20"];

export default function GrowthRanking({ compact = false }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.User.list("-created_date", 500).then(all => {
      const sorted = all
        .filter(u => (u.points || 0) > 0)
        .sort((a, b) => (b.points || 0) - (a.points || 0))
        .slice(0, compact ? 5 : 20);
      setUsers(sorted);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-6 h-6 border-3 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-8">
        <Trophy size={32} className="text-white/15 mx-auto mb-3" />
        <p className="font-sans text-[13px] text-white/40">Aún no hay ranking. ¡Sé el primero en ganar puntos!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Top 3 Podium */}
      {!compact && users.length >= 3 && (
        <div className="flex items-end justify-center gap-4 mb-8 pt-4">
          {[1, 0, 2].map(idx => {
            const u = users[idx];
            if (!u) return null;
            const Icon = RANK_ICONS[idx];
            const isFirst = idx === 0;
            return (
              <motion.div
                key={u.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: idx * 0.15 }}
                className={`flex flex-col items-center ${isFirst ? "order-2" : idx === 1 ? "order-1" : "order-3"}`}
              >
                <Icon size={isFirst ? 28 : 20} className={RANK_COLORS[idx]} />
                <div className={`relative ${isFirst ? "w-20 h-20" : "w-16 h-16"} rounded-full border-3 ${RANK_BG[idx]} overflow-hidden mt-2 mb-2`}>
                  {u.avatar_url ? (
                    <img src={u.avatar_url} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-ndfm-gold/20 flex items-center justify-center">
                      <span className="font-serif font-black text-ndfm-gold text-[20px]">{(u.full_name || "?")[0]}</span>
                    </div>
                  )}
                </div>
                <p className="font-sans font-bold text-[12px] text-white text-center truncate max-w-[100px]">{u.full_name || "Usuario"}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Star size={12} className="text-ndfm-gold" />
                  <span className="font-sans font-black text-ndfm-gold text-[14px]">{u.points || 0}</span>
                </div>
                <div className={`${isFirst ? "h-24" : idx === 1 ? "h-16" : "h-12"} w-20 ${RANK_BG[idx]} rounded-t-xl mt-2 flex items-center justify-center border`}>
                  <span className="font-serif font-black text-white/80 text-[20px]">#{idx + 1}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Rest of the list */}
      {users.slice(compact ? 0 : 3).map((u, i) => {
        const rank = compact ? i + 1 : i + 4;
        return (
          <div key={u.id} className="flex items-center gap-4 bg-ndfm-surface border border-white/8 rounded-xl p-3 hover:border-ndfm-gold/20 transition-all">
            <div className="w-8 text-center shrink-0">
              <span className="font-sans font-black text-white/40 text-[14px]">#{rank}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-ndfm-gold/10 overflow-hidden shrink-0">
              {u.avatar_url ? (
                <img src={u.avatar_url} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="font-serif font-bold text-ndfm-gold text-[14px]">{(u.full_name || "?")[0]}</span>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-bold text-white text-[13px] truncate">{u.full_name || "Usuario"}</p>
              <div className="flex items-center gap-2">
                {u.streak > 0 && (
                  <span className="font-sans text-[10px] text-orange-400 flex items-center gap-0.5">
                    <Flame size={10} /> {u.streak}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Star size={14} className="text-ndfm-gold" />
              <span className="font-sans font-black text-ndfm-gold text-[15px]">{u.points || 0}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}