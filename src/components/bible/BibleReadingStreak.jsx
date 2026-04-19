import { useState, useEffect } from "react";
import { Flame, BookOpen, Target, Trophy } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";

export default function BibleReadingStreak({ isDark, bgCard }) {
  const [streak, setStreak] = useState(0);
  const [totalChapters, setTotalChapters] = useState(0);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    base44.auth.me().then(me => {
      if (me) {
        setStreak(me.bible_streak || 0);
        setTotalChapters(me.chapters_read || 0);
        const pts = me.points || 0;
        setLevel(Math.floor(pts / 100) + 1);
      }
    }).catch(() => {});
  }, []);

  const stats = [
    { icon: Flame, label: "Racha", value: `${streak} días`, color: "text-orange-400", bg: "from-orange-500/20 to-red-500/10", border: "border-orange-400/20" },
    { icon: BookOpen, label: "Capítulos", value: totalChapters, color: "text-sky-400", bg: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/20" },
    { icon: Trophy, label: "Nivel Fe", value: level, color: "text-ndfm-gold", bg: "from-ndfm-gold/20 to-amber-600/10", border: "border-ndfm-gold/20" },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            className={`${bgCard} border rounded-2xl p-4 text-center transition-colors`}
          >
            <div className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${s.bg} border ${s.border} flex items-center justify-center mb-2`}>
              <Icon size={18} className={s.color} />
            </div>
            <p className={`font-sans font-black text-[20px] ${isDark ? 'text-white' : 'text-ndfm-charcoal'}`}>{s.value}</p>
            <p className="font-sans text-[10px] text-ndfm-gray uppercase tracking-wider font-bold">{s.label}</p>
          </motion.div>
        );
      })}
    </div>
  );
}