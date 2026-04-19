import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Activity, Trophy, BookOpen, Heart, MessageSquare, Users, Shield, Flame, CheckCircle2, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const TYPE_CONFIG = {
  reto: { icon: Trophy, color: "text-amber-400", bg: "bg-amber-500/15", ring: "ring-amber-500/20", label: "completó un reto" },
  badge: { icon: Shield, color: "text-indigo-400", bg: "bg-indigo-500/15", ring: "ring-indigo-500/20", label: "ganó una insignia" },
  devocional: { icon: BookOpen, color: "text-sky-400", bg: "bg-sky-500/15", ring: "ring-sky-500/20", label: "leyó un devocional" },
  oracion: { icon: Heart, color: "text-rose-400", bg: "bg-rose-500/15", ring: "ring-rose-500/20", label: "oró por alguien" },
  follow: { icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/15", ring: "ring-emerald-500/20", label: "se unió al escuadrón" },
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `hace ${days}d`;
  return `hace ${Math.floor(days / 7)}sem`;
}

export default function ActivityTimeline() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!user) return;
    const email = user.email;
    Promise.all([
      base44.entities.RetoProgreso.filter({ user_email: email, status: "completado" }, "-created_date", 8),
      base44.entities.UserBadge.filter({ user_email: email }, "-created_date", 8),
      base44.entities.DevocionalFavorito.filter({ user_email: email }, "-created_date", 8),
      base44.entities.PeticionOracion.filter({ created_by: email }, "-created_date", 5),
      base44.entities.UserFollow.filter({ follower_email: email }, "-created_date", 5),
    ]).then(([retos, badges, devos, oraciones, follows]) => {
      const all = [
        ...retos.map(r => ({ type: "reto", title: r.reto_title || "Reto espiritual", date: r.completed_date || r.created_date, xp: "+20 XP" })),
        ...badges.map(b => ({ type: "badge", title: b.badge_name || "Insignia", date: b.earned_date || b.created_date, xp: "+50 XP" })),
        ...devos.map(d => ({ type: "devocional", title: d.devocional_title || "Devocional", date: d.created_date, xp: "+15 XP" })),
        ...oraciones.map(o => ({ type: "oracion", title: o.categoria || "Oración", date: o.created_date, xp: "+10 XP" })),
        ...follows.map(f => ({ type: "follow", title: f.following_email?.split("@")[0] || "Miembro", date: f.created_date, xp: "+5 XP" })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date));
      setItems(all);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const visible = showAll ? items : items.slice(0, 6);

  if (loading) return null;
  if (items.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-[#1A1714] to-[#171411] border border-sky-500/12 rounded-[2rem] overflow-hidden shadow-[0_0_30px_rgba(14,165,233,0.06)]">
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/25 to-indigo-500/15 flex items-center justify-center shadow-[0_0_15px_rgba(14,165,233,0.2)]">
          <Activity size={16} className="text-sky-400" />
        </div>
        <div>
          <h3 className="font-sans font-bold text-white text-[15px]">Tu Actividad</h3>
          <p className="font-sans text-[9px] text-white/30">{items.length} acciones registradas</p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <div className="relative ml-4 border-l border-white/[0.06]">
          <AnimatePresence mode="popLayout">
            {visible.map((item, i) => {
              const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.reto;
              const Icon = config.icon;
              return (
                <motion.div
                  key={`${item.type}-${i}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ delay: i * 0.04 }}
                  className="relative pl-6 pb-4 last:pb-0"
                >
                  {/* Timeline dot */}
                  <div className={`absolute -left-[9px] top-1.5 w-[18px] h-[18px] rounded-full ${config.bg} ring-2 ${config.ring} flex items-center justify-center`}>
                    <Icon size={9} className={config.color} />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-[11px] text-white/70">
                        <span className="font-bold text-white/90">{item.title}</span>
                        <span className="text-white/40"> — {config.label}</span>
                      </p>
                      <p className="font-sans text-[9px] text-white/25 mt-0.5">{timeAgo(item.date)}</p>
                    </div>
                    <span className="font-sans text-[9px] font-black text-ndfm-gold/60 bg-ndfm-gold/10 px-2 py-0.5 rounded-full shrink-0">{item.xp}</span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {items.length > 6 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] font-sans text-[10px] font-bold text-white/40 hover:text-white/60 hover:bg-white/[0.05] transition-all"
          >
            <ChevronDown size={12} className={`transition-transform ${showAll ? "rotate-180" : ""}`} />
            {showAll ? "Ver menos" : `Ver ${items.length - 6} más`}
          </button>
        )}
      </div>
    </div>
  );
}