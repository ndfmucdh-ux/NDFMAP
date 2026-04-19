import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Target, CheckCircle2, Flame, BookOpen, Users, Heart, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";

const DAILY_CHALLENGES = [
  { id: "read_chapter", icon: BookOpen, label: "Leer 1 capítulo hoy", pts: 5, color: "sky" },
  { id: "memorize_verse", icon: Star, label: "Memorizar un versículo", pts: 10, color: "amber" },
  { id: "share_verse", icon: Users, label: "Compartir un versículo", pts: 5, color: "teal" },
  { id: "pray_15min", icon: Heart, label: "Orar 15 minutos", pts: 10, color: "rose" },
  { id: "read_3chapters", icon: Flame, label: "Leer 3 capítulos", pts: 15, color: "orange" },
];

const COLOR_MAP = {
  sky: { bg: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/20", text: "text-sky-400", check: "bg-sky-500" },
  amber: { bg: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/20", text: "text-amber-400", check: "bg-amber-500" },
  teal: { bg: "from-teal-500/20 to-emerald-500/10", border: "border-teal-400/20", text: "text-teal-400", check: "bg-teal-500" },
  rose: { bg: "from-rose-500/20 to-pink-500/10", border: "border-rose-400/20", text: "text-rose-400", check: "bg-rose-500" },
  orange: { bg: "from-orange-500/20 to-red-500/10", border: "border-orange-400/20", text: "text-orange-400", check: "bg-orange-500" },
};

export default function BibleDailyChallenges({ isDark, bgCard }) {
  const [completed, setCompleted] = useState(() => {
    const today = new Date().toDateString();
    const saved = localStorage.getItem("ndfm_bible_challenges");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.date === today) return parsed.ids;
    }
    return [];
  });

  const save = (ids) => {
    setCompleted(ids);
    localStorage.setItem("ndfm_bible_challenges", JSON.stringify({ date: new Date().toDateString(), ids }));
  };

  const toggle = async (id, pts) => {
    if (completed.includes(id)) {
      save(completed.filter(c => c !== id));
    } else {
      save([...completed, id]);
      try {
        const me = await base44.auth.me();
        if (me) await base44.auth.updateMe({ points: (me.points || 0) + pts });
      } catch {}
    }
  };

  const totalPts = DAILY_CHALLENGES.filter(c => completed.includes(c.id)).reduce((a, c) => a + c.pts, 0);
  const pct = Math.round((completed.length / DAILY_CHALLENGES.length) * 100);

  return (
    <div className={`rounded-3xl p-5 border transition-colors mt-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-orange-500/15 shadow-[0_0_20px_rgba(249,115,22,0.06)]' : 'bg-white border-orange-200/40 shadow-lg'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500/20 to-red-500/10 border border-orange-400/20 flex items-center justify-center">
            <Target size={16} className="text-orange-400" />
          </motion.div>
          <h3 className="font-serif font-bold text-[16px]">Misiones del Día</h3>
        </div>
        <span className="font-sans text-[11px] font-bold bg-gradient-to-r from-ndfm-gold to-amber-500 bg-clip-text text-transparent">{totalPts} pts ganados</span>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/8' : 'bg-gray-200'}`}>
          <motion.div
            className="h-full bg-gradient-to-r from-ndfm-gold to-amber-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className={`font-sans text-[10px] mt-1 ${isDark ? 'text-white/40' : 'text-gray-500'}`}>{completed.length}/{DAILY_CHALLENGES.length} completadas · {pct}%</p>
      </div>

      <div className="space-y-2">
        {DAILY_CHALLENGES.map((ch, i) => {
          const Icon = ch.icon;
          const done = completed.includes(ch.id);
          const c = COLOR_MAP[ch.color];
          return (
            <motion.button
              key={ch.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => toggle(ch.id, ch.pts)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                done
                  ? isDark ? 'bg-white/5 border-white/10' : 'bg-green-50 border-green-200'
                  : isDark ? 'bg-white/[0.02] border-white/5 hover:border-white/15' : 'bg-gray-50 border-gray-100 hover:bg-gray-100'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${done ? `${c.check} text-white` : `bg-gradient-to-br ${c.bg} border ${c.border}`}`}>
                {done ? <CheckCircle2 size={14} /> : <Icon size={14} className={c.text} />}
              </div>
              <span className={`flex-1 text-left font-sans text-[12px] font-semibold ${done ? 'line-through opacity-60' : isDark ? 'text-white/80' : 'text-gray-700'}`}>
                {ch.label}
              </span>
              <span className={`font-sans text-[10px] font-bold ${done ? 'text-green-500' : c.text}`}>+{ch.pts}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}