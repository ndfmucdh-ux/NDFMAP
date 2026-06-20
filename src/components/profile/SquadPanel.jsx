import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";
import { Users, UserPlus, Heart, MessageSquare, Flame, Trophy, ChevronRight, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function SquadPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [feed, setFeed] = useState([]);
  const [tab, setTab] = useState("squad");

  useEffect(() => {
    if (!user) return;
    Promise.all([
      base44.entities.UserFollow.filter({ follower_email: user.email }, "-created_date", 1000),
      base44.entities.UserFollow.filter({ following_email: user.email }, "-created_date", 1000),
      base44.entities.User.list("-created_date", 50),
    ]).then(([fing, fers, users]) => {
      setFollowing(fing);
      setFollowers(fers);
      setAllUsers(users.filter(u => u.email !== user.email));
    }).catch(() => {});

    // Build activity feed from recent completions, follows, etc.
    Promise.all([
      base44.entities.RetoProgreso.filter({ status: "completado" }, "-created_date", 10),
      base44.entities.UserBadge.list("-created_date", 10),
    ]).then(([retos, badges]) => {
      const items = [
        ...retos.map(r => ({ type: "reto", email: r.user_email, title: r.reto_title, date: r.completed_date || r.created_date })),
        ...badges.map(b => ({ type: "badge", email: b.user_email, title: b.badge_name, date: b.earned_date || b.created_date })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 15);
      setFeed(items);
    }).catch(() => {});
  }, [user]);

  const followingEmails = following.map(f => f.following_email);
  const squadMembers = allUsers.filter(u => followingEmails.includes(u.email));
  const suggestions = allUsers.filter(u => !followingEmails.includes(u.email)).slice(0, 6);

  const handleFollow = async (email) => {
    try {
      await base44.entities.UserFollow.create({ follower_email: user.email, following_email: email });
      setFollowing(prev => [...prev, { follower_email: user.email, following_email: email }]);
    } catch (e) {
      console.error(e);
      toast.error("No se pudo seguir. Intenta de nuevo.");
    }
  };

  const getUserName = (email) => allUsers.find(u => u.email === email)?.full_name || email.split("@")[0];
  const getUserAvatar = (email) => allUsers.find(u => u.email === email)?.avatar_url;

  const timeAgo = (dateStr) => {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const hrs = Math.floor(diff / 3600000);
    if (hrs < 1) return "hace un momento";
    if (hrs < 24) return `hace ${hrs}h`;
    return `hace ${Math.floor(hrs / 24)}d`;
  };

  const TABS = [
    { key: "squad", label: "Mi Squad", icon: Users },
    { key: "feed", label: "Actividad", icon: Flame },
    { key: "discover", label: "Descubrir", icon: UserPlus },
  ];

  return (
    <div className="bg-gradient-to-br from-[#1A1520] to-[#171411] border border-indigo-500/15 rounded-[2rem] overflow-hidden shadow-[0_0_30px_rgba(99,102,241,0.08)]">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/30 to-violet-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <Users size={18} className="text-indigo-400" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-white text-[16px]">Escuadrón de Fe</h3>
            <p className="font-sans text-[10px] text-white/35">{followers.length} seguidores · {following.length} siguiendo</p>
          </div>
        </div>
        {/* Tabs */}
        <div className="flex gap-1 bg-white/[0.03] rounded-xl p-1">
          {TABS.map(t => {
            const tabColors = { squad: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25", feed: "bg-amber-500/15 text-amber-300 border-amber-500/25", discover: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25" };
            return (
              <button key={t.key} onClick={() => setTab(t.key)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg font-sans text-[10px] font-bold transition-all ${tab === t.key ? `${tabColors[t.key]} border` : "text-white/40 hover:text-white/60"}`}>
                <t.icon size={12} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-5 pb-5 max-h-[400px] overflow-y-auto">
        <AnimatePresence mode="wait">
          {tab === "squad" && (
            <motion.div key="squad" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2 pt-2">
              {squadMembers.length === 0 ? (
                <div className="text-center py-8">
                  <Users size={32} className="text-white/10 mx-auto mb-3" />
                  <p className="font-sans text-[12px] text-white/30">Aún no sigues a nadie</p>
                  <button onClick={() => setTab("discover")} className="mt-2 font-sans text-[11px] font-bold text-ndfm-gold">Descubrir personas →</button>
                </div>
              ) : squadMembers.map(m => (
                <div key={m.email} className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.05] rounded-xl p-3 hover:bg-white/[0.06] transition-colors group">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-ndfm-gold/30 to-rose-500/20 flex items-center justify-center shrink-0">
                    {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" /> : <span className="text-[14px] font-bold text-white">{m.full_name?.[0]}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-bold text-[12px] text-white truncate">{m.full_name}</p>
                    <p className="font-sans text-[9px] text-white/30">🔥 {m.streak || 0} días · ⭐ {m.points || 0} pts</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="w-7 h-7 rounded-full bg-white/[0.06] flex items-center justify-center text-white/40 hover:text-rose-400"><Heart size={12} /></button>
                    <button onClick={() => navigate("/chat")} className="w-7 h-7 rounded-full bg-white/[0.06] flex items-center justify-center text-white/40 hover:text-ndfm-gold"><MessageSquare size={12} /></button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {tab === "feed" && (
            <motion.div key="feed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2 pt-2">
              {feed.length === 0 ? (
                <p className="text-center py-8 font-sans text-[12px] text-white/30">No hay actividad reciente</p>
              ) : feed.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="flex items-start gap-3 bg-white/[0.02] border border-white/[0.04] rounded-xl p-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-ndfm-gold/20 to-purple-500/20 flex items-center justify-center shrink-0">
                    {getUserAvatar(item.email) ? <img src={getUserAvatar(item.email)} className="w-full h-full object-cover" /> : <span className="text-[10px] font-bold text-white">{getUserName(item.email)?.[0]}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[11px] text-white/70">
                      <span className="font-bold text-white">{getUserName(item.email)}</span>
                      {item.type === "reto" ? " completó el reto " : " ganó la insignia "}
                      <span className="text-ndfm-gold font-bold">{item.title}</span>
                    </p>
                    <p className="font-sans text-[9px] text-white/25 mt-0.5">{timeAgo(item.date)}</p>
                  </div>
                  {item.type === "reto" ? <Trophy size={14} className="text-amber-400 shrink-0 mt-1" /> : <Flame size={14} className="text-rose-400 shrink-0 mt-1" />}
                </motion.div>
              ))}
            </motion.div>
          )}

          {tab === "discover" && (
            <motion.div key="discover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2 pt-2">
              <p className="font-sans text-[10px] text-white/35 mb-2">Personas que quizás conozcas</p>
              {suggestions.map(s => (
                <div key={s.email} className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.05] rounded-xl p-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500/20 to-ndfm-gold/20 flex items-center justify-center shrink-0">
                    {s.avatar_url ? <img src={s.avatar_url} className="w-full h-full object-cover" /> : <span className="text-[14px] font-bold text-white">{s.full_name?.[0]}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-bold text-[12px] text-white truncate">{s.full_name}</p>
                    <p className="font-sans text-[9px] text-white/30">⭐ {s.points || 0} pts</p>
                  </div>
                  <button onClick={() => handleFollow(s.email)} className="flex items-center gap-1 bg-gradient-to-r from-rose-500/20 to-ndfm-gold/20 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-bold px-3 py-1.5 rounded-full hover:from-rose-500/30 hover:to-ndfm-gold/30 transition-all">
                    <UserPlus size={11} /> Seguir
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}