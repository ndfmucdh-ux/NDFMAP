import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Globe, Trophy, BookOpen, Heart, Shield, Users, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const BIBLICAL_REACTIONS = ["🙏", "🔥", "✝️", "👑", "⚔️", "🕊️", "💪", "❤️"];

const TYPE_CONFIG = {
  badge: { icon: Shield, color: "text-indigo-400", bg: "bg-indigo-500/15", label: "ganó la insignia" },
  reto: { icon: Trophy, color: "text-amber-400", bg: "bg-amber-500/15", label: "completó el reto" },
  devocional: { icon: BookOpen, color: "text-sky-400", bg: "bg-sky-500/15", label: "terminó el devocional" },
  oracion_respondida: { icon: Heart, color: "text-rose-400", bg: "bg-rose-500/15", label: "recibió respuesta de oración" },
  follow: { icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/15", label: "se unió a la comunidad" },
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  return `hace ${Math.floor(hrs / 24)}d`;
}

export default function CommunityWallFeed() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [reactions, setReactions] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [activeReactionPicker, setActiveReactionPicker] = useState(null);

  useEffect(() => {
    Promise.all([
      base44.entities.UserBadge.list("-created_date", 15),
      base44.entities.RetoProgreso.filter({ status: "completado" }, "-created_date", 15),
      base44.entities.DevocionalFavorito.list("-created_date", 15),
      base44.entities.PeticionOracion.filter({ status: "respondida" }, "-created_date", 10),
      base44.entities.User.list("-created_date", 100),
      base44.entities.CommunityReaction.list("-created_date", 200),
    ]).then(([badges, retos, devos, oraciones, users, rxns]) => {
      setAllUsers(users);
      const all = [
        ...badges.map(b => ({ type: "badge", id: b.id, email: b.user_email, title: b.badge_name || "Insignia", date: b.earned_date || b.created_date })),
        ...retos.map(r => ({ type: "reto", id: r.id, email: r.user_email, title: r.reto_title || "Reto", date: r.completed_date || r.created_date })),
        ...devos.map(d => ({ type: "devocional", id: d.id, email: d.user_email, title: d.devocional_title || "Devocional", date: d.created_date })),
        ...oraciones.map(o => ({ type: "oracion_respondida", id: o.id, email: o.created_by, title: o.categoria || "Oración", date: o.updated_date || o.created_date })),
      ].filter(i => i.email !== user?.email)
       .sort((a, b) => new Date(b.date) - new Date(a.date));

      setItems(all);

      // Group reactions by item_key
      const grouped = {};
      rxns.forEach(r => {
        if (!grouped[r.item_key]) grouped[r.item_key] = [];
        grouped[r.item_key].push(r);
      });
      setReactions(grouped);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const getUser = (email) => allUsers.find(u => u.email === email);
  const getName = (email) => getUser(email)?.full_name || email?.split("@")[0] || "Miembro";
  const getAvatar = (email) => getUser(email)?.avatar_url;

  const handleReact = async (itemKey, emoji) => {
    if (!user) return;
    setActiveReactionPicker(null);
    const existing = (reactions[itemKey] || []).find(r => r.reactor_email === user.email && r.emoji === emoji);
    try {
      if (existing) {
        await base44.entities.CommunityReaction.delete(existing.id);
        setReactions(prev => ({ ...prev, [itemKey]: (prev[itemKey] || []).filter(r => r.id !== existing.id) }));
      } else {
        const newR = await base44.entities.CommunityReaction.create({ item_key: itemKey, reactor_email: user.email, emoji });
        setReactions(prev => ({ ...prev, [itemKey]: [...(prev[itemKey] || []), newR] }));
      }
    } catch (e) {
      console.error(e);
      toast.error("No se pudo registrar la reacción.");
    }
  };

  const visible = showAll ? items : items.slice(0, 8);

  if (loading) return null;
  if (items.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-[#1A1520] via-[#1A1714] to-[#171411] border border-emerald-500/15 rounded-[2rem] overflow-hidden shadow-[0_0_30px_rgba(16,185,129,0.08)]">
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <Globe size={18} className="text-emerald-400" />
        </div>
        <div>
          <h3 className="font-sans font-black text-white text-[15px]">Muro de Comunidad</h3>
          <p className="font-sans text-[9px] text-white/30">Actualizaciones en tiempo real de la iglesia</p>
        </div>
      </div>

      <div className="px-5 pb-5 space-y-3">
        <AnimatePresence mode="popLayout">
          {visible.map((item, i) => {
            const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.badge;
            const Icon = config.icon;
            const itemKey = `${item.type}_${item.id}`;
            const itemReactions = reactions[itemKey] || [];
            const myReactions = itemReactions.filter(r => r.reactor_email === user?.email).map(r => r.emoji);

            // Group reactions by emoji
            const emojiGroups = {};
            itemReactions.forEach(r => {
              if (!emojiGroups[r.emoji]) emojiGroups[r.emoji] = 0;
              emojiGroups[r.emoji]++;
            });

            return (
              <motion.div
                key={itemKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-ndfm-gold/20 to-purple-500/20 flex items-center justify-center shrink-0">
                    {getAvatar(item.email) ? (
                      <img src={getAvatar(item.email)} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[12px] font-bold text-white">{getName(item.email)?.[0]}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[11px] text-white/70">
                      <span className="font-bold text-white">{getName(item.email)}</span>
                      <span className="text-white/40"> {config.label} </span>
                      <span className="text-ndfm-gold font-bold">{item.title}</span>
                    </p>
                    <p className="font-sans text-[9px] text-white/25 mt-0.5">{timeAgo(item.date)}</p>
                  </div>
                  <div className={`w-7 h-7 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                    <Icon size={13} className={config.color} />
                  </div>
                </div>

                {/* Reaction bar */}
                <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                  {Object.entries(emojiGroups).map(([emoji, count]) => (
                    <button
                      key={emoji}
                      onClick={() => handleReact(itemKey, emoji)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border transition-all ${
                        myReactions.includes(emoji)
                          ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold"
                          : "bg-white/[0.04] border-white/[0.06] text-white/50 hover:border-white/15"
                      }`}
                    >
                      {emoji} <span className="font-sans text-[9px] font-bold">{count}</span>
                    </button>
                  ))}

                  <div className="relative">
                    <button
                      onClick={() => setActiveReactionPicker(activeReactionPicker === itemKey ? null : itemKey)}
                      className="w-6 h-6 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/[0.08] transition-all text-[10px]"
                    >
                      +
                    </button>
                    {activeReactionPicker === itemKey && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute bottom-8 left-0 z-20 bg-[#2A2520] border border-ndfm-gold/20 rounded-xl p-2 flex gap-1 shadow-2xl"
                      >
                        {BIBLICAL_REACTIONS.map(e => (
                          <button
                            key={e}
                            onClick={() => handleReact(itemKey, e)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-[16px] hover:bg-white/10 transition-all ${myReactions.includes(e) ? "bg-ndfm-gold/20 ring-1 ring-ndfm-gold/30" : ""}`}
                          >
                            {e}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {items.length > 8 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] font-sans text-[10px] font-bold text-white/40 hover:text-white/60 transition-all"
          >
            <ChevronDown size={12} className={showAll ? "rotate-180" : ""} />
            {showAll ? "Ver menos" : `Ver ${items.length - 8} más`}
          </button>
        )}
      </div>
    </div>
  );
}