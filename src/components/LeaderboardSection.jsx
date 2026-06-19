import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Trophy, Crown, Medal, Star, Flame, Award } from "lucide-react";
import { motion } from "framer-motion";

const RANK_ICONS = [Crown, Trophy, Medal];
const RANK_COLORS = ["text-yellow-400", "text-slate-300", "text-amber-600"];
const RANK_BG = ["bg-yellow-400/15 border-yellow-400/30", "bg-slate-300/10 border-slate-300/20", "bg-amber-600/10 border-amber-600/20"];

const TOP10_BADGES = [
  "🥇", "🥈", "🥉", "🏅", "🏅", "⭐", "⭐", "⭐", "✨", "✨"
];

export default function LeaderboardSection({ embedded, title }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("historico");

  useEffect(() => {
    base44.entities.User.list("-created_date", 500).then(all => {
      const sorted = all
        .filter(u => (u.points || 0) > 0)
        .sort((a, b) => (b.points || 0) - (a.points || 0))
        .slice(0, 20);
      setUsers(sorted);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filters = [
    { key: "semana", label: "Esta Semana" },
    { key: "mes", label: "Este Mes" },
    { key: "historico", label: "Histórico" },
  ];

  return (
    <section className={embedded ? "" : "py-6 lg:py-12 px-6 lg:px-20 bg-ndfm-dark"}>
      <div className={embedded ? "" : "max-w-[800px] mx-auto"}>
        {/* Header */}
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-4">
            <Trophy size={14} /> {embedded ? "AVANCES DEL REINO" : "TABLA DE POSICIONES"}
          </span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[36px] leading-tight">
            {title || "Guerreros de la"} {!title && <em className="text-ndfm-gold not-italic">Fe</em>}
          </h2>
          <p className="font-serif text-white/50 text-[14px] mt-2">Compite sanamente por la corona incorruptible</p>
        </div>

        {/* Filter Pills */}
        <div className="flex justify-center gap-2 mb-8">
          {filters.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`font-sans text-[11px] font-bold px-5 py-2 rounded-full border transition-all ${
                filter === f.key ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold" : "bg-white/5 text-white/50 border-white/10 hover:border-ndfm-gold/40"
              }`}>
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12">
            <Trophy size={48} className="text-white/15 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[16px]">Aún no hay guerreros en el ranking. ¡Sé el primero!</p>
          </div>
        ) : (
          <>
            {/* Podium — Top 3 */}
            {users.length >= 3 && (
              <div className="flex items-end justify-center gap-3 mb-10">
                {[1, 0, 2].map(idx => {
                  const u = users[idx];
                  if (!u) return null;
                  const Icon = RANK_ICONS[idx];
                  const isFirst = idx === 0;
                  return (
                    <motion.div key={u.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: idx * 0.15 }}
                      className={`flex flex-col items-center ${isFirst ? "order-2" : idx === 1 ? "order-1" : "order-3"}`}>
                      <Icon size={isFirst ? 32 : 22} className={RANK_COLORS[idx]} />
                      <div className={`relative ${isFirst ? "w-20 h-20" : "w-16 h-16"} rounded-full border-2 ${RANK_BG[idx]} overflow-hidden mt-2 mb-2 shadow-lg`}>
                        {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full object-cover" /> : (
                          <div className="w-full h-full bg-ndfm-gold/20 flex items-center justify-center">
                            <span className="font-serif font-black text-ndfm-gold text-[22px]">{(u.full_name || "?")[0]}</span>
                          </div>
                        )}
                      </div>
                      <p className="font-sans font-bold text-[12px] text-white text-center truncate max-w-[100px]">{u.full_name || "Usuario"}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star size={12} className="text-ndfm-gold fill-ndfm-gold" />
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

            {/* Remaining users */}
            <div className="space-y-2">
              {users.slice(3).map((u, i) => {
                const rank = i + 4;
                const isTop10 = rank <= 10;
                return (
                  <motion.div key={u.id} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className={`flex items-center gap-4 rounded-xl p-3.5 transition-all ${
                      isTop10 ? "bg-ndfm-gold/5 border border-ndfm-gold/15 hover:border-ndfm-gold/30" : "bg-ndfm-surface border border-white/6 hover:border-white/15"
                    }`}>
                    <div className="w-8 text-center shrink-0">
                      {isTop10 ? (
                        <span className="text-[16px]">{TOP10_BADGES[rank - 1]}</span>
                      ) : (
                        <span className="font-sans font-black text-white/30 text-[13px]">#{rank}</span>
                      )}
                    </div>
                    <div className="w-9 h-9 rounded-full bg-ndfm-gold/10 overflow-hidden shrink-0">
                      {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full object-cover" /> : (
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
                            <Flame size={10} /> {u.streak} racha
                          </span>
                        )}
                        {isTop10 && (
                          <span className="font-sans text-[9px] text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Award size={9} /> Top 10
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Star size={14} className="text-ndfm-gold fill-ndfm-gold" />
                      <span className="font-sans font-black text-ndfm-gold text-[15px]">{u.points || 0}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}