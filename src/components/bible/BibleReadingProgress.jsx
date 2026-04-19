import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, ChevronDown, Trophy } from "lucide-react";

const TOTAL_CHAPTERS = 1189;
const STORAGE_KEY = "ndfm_bible_progress";

export function markChapterRead(bookId, chapter) {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  const key = `${bookId}-${chapter}`;
  data[key] = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getProgress() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
}

const TESTAMENT_BOOKS = {
  old: [
    { id: 1, name: "Gn", ch: 50 }, { id: 2, name: "Ex", ch: 40 }, { id: 3, name: "Lv", ch: 27 },
    { id: 4, name: "Nm", ch: 36 }, { id: 5, name: "Dt", ch: 34 }, { id: 6, name: "Jos", ch: 24 },
    { id: 7, name: "Jue", ch: 21 }, { id: 8, name: "Rt", ch: 4 }, { id: 9, name: "1S", ch: 31 },
    { id: 10, name: "2S", ch: 24 }, { id: 11, name: "1R", ch: 22 }, { id: 12, name: "2R", ch: 25 },
    { id: 13, name: "1Cr", ch: 29 }, { id: 14, name: "2Cr", ch: 36 }, { id: 15, name: "Esd", ch: 10 },
    { id: 16, name: "Neh", ch: 13 }, { id: 17, name: "Est", ch: 10 }, { id: 18, name: "Job", ch: 42 },
    { id: 19, name: "Sal", ch: 150 }, { id: 20, name: "Pr", ch: 31 }, { id: 21, name: "Ecl", ch: 12 },
    { id: 22, name: "Cnt", ch: 8 }, { id: 23, name: "Is", ch: 66 }, { id: 24, name: "Jr", ch: 52 },
    { id: 25, name: "Lm", ch: 5 }, { id: 26, name: "Ez", ch: 48 }, { id: 27, name: "Dn", ch: 12 },
    { id: 28, name: "Os", ch: 14 }, { id: 29, name: "Jl", ch: 3 }, { id: 30, name: "Am", ch: 9 },
    { id: 31, name: "Abd", ch: 1 }, { id: 32, name: "Jon", ch: 4 }, { id: 33, name: "Miq", ch: 7 },
    { id: 34, name: "Nah", ch: 3 }, { id: 35, name: "Hab", ch: 3 }, { id: 36, name: "Sof", ch: 3 },
    { id: 37, name: "Hag", ch: 2 }, { id: 38, name: "Zac", ch: 14 }, { id: 39, name: "Mal", ch: 4 },
  ],
  new: [
    { id: 40, name: "Mt", ch: 28 }, { id: 41, name: "Mc", ch: 16 }, { id: 42, name: "Lc", ch: 24 },
    { id: 43, name: "Jn", ch: 21 }, { id: 44, name: "Hch", ch: 28 }, { id: 45, name: "Ro", ch: 16 },
    { id: 46, name: "1Co", ch: 16 }, { id: 47, name: "2Co", ch: 13 }, { id: 48, name: "Gl", ch: 6 },
    { id: 49, name: "Ef", ch: 6 }, { id: 50, name: "Fil", ch: 4 }, { id: 51, name: "Col", ch: 4 },
    { id: 52, name: "1Ts", ch: 5 }, { id: 53, name: "2Ts", ch: 3 }, { id: 54, name: "1Ti", ch: 6 },
    { id: 55, name: "2Ti", ch: 4 }, { id: 56, name: "Tit", ch: 3 }, { id: 57, name: "Flm", ch: 1 },
    { id: 58, name: "He", ch: 13 }, { id: 59, name: "Stg", ch: 5 }, { id: 60, name: "1P", ch: 5 },
    { id: 61, name: "2P", ch: 3 }, { id: 62, name: "1Jn", ch: 5 }, { id: 63, name: "2Jn", ch: 1 },
    { id: 64, name: "3Jn", ch: 1 }, { id: 65, name: "Jud", ch: 1 }, { id: 66, name: "Ap", ch: 22 },
  ]
};

export default function BibleReadingProgress({ isDark, bgCard }) {
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    setProgress(getProgress());
    const handler = () => setProgress(getProgress());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const readCount = Object.keys(progress).length;
  const pct = Math.round((readCount / TOTAL_CHAPTERS) * 100);

  const countForTestament = (books) => {
    let total = 0, read = 0;
    books.forEach(b => {
      total += b.ch;
      for (let c = 1; c <= b.ch; c++) {
        if (progress[`${b.id}-${c}`]) read++;
      }
    });
    return { total, read, pct: total > 0 ? Math.round((read / total) * 100) : 0 };
  };

  const oldT = countForTestament(TESTAMENT_BOOKS.old);
  const newT = countForTestament(TESTAMENT_BOOKS.new);

  return (
    <div className={`${bgCard} rounded-3xl border transition-colors overflow-hidden mt-6`}>
      <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-emerald-500/15' : 'bg-emerald-100'}`}>
            <Trophy size={18} className="text-emerald-500" />
          </div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[15px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Progreso de Lectura</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/40' : 'text-gray-500'}`}>{readCount} de {TOTAL_CHAPTERS} capítulos · {pct}%</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-ndfm-gold transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {/* Mini progress bar always visible */}
      <div className={`mx-5 mb-4 h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/8' : 'bg-gray-200'}`}>
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-400"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8 }}
        />
      </div>

      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="px-5 pb-5 space-y-4 overflow-hidden"
        >
          {/* AT / NT bars */}
          {[
            { label: "Antiguo Testamento", stats: oldT, color: "from-amber-500 to-orange-400" },
            { label: "Nuevo Testamento", stats: newT, color: "from-sky-500 to-blue-400" },
          ].map(t => (
            <div key={t.label}>
              <div className="flex items-center justify-between mb-1">
                <span className={`font-sans text-[11px] font-bold ${isDark ? 'text-white/60' : 'text-gray-600'}`}>{t.label}</span>
                <span className={`font-sans text-[10px] font-bold ${isDark ? 'text-white/35' : 'text-gray-400'}`}>{t.stats.read}/{t.stats.total}</span>
              </div>
              <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/8' : 'bg-gray-200'}`}>
                <div className={`h-full rounded-full bg-gradient-to-r ${t.color}`} style={{ width: `${t.stats.pct}%` }} />
              </div>
            </div>
          ))}

          {/* Book grid - mini heatmap */}
          <div>
            <p className={`font-sans text-[10px] font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Vista por libro</p>
            <div className="flex flex-wrap gap-1">
              {[...TESTAMENT_BOOKS.old, ...TESTAMENT_BOOKS.new].map(b => {
                let bookRead = 0;
                for (let c = 1; c <= b.ch; c++) { if (progress[`${b.id}-${c}`]) bookRead++; }
                const bookPct = b.ch > 0 ? bookRead / b.ch : 0;
                const bgOpacity = bookPct === 0 ? (isDark ? 'bg-white/5' : 'bg-gray-100') 
                  : bookPct < 0.5 ? (isDark ? 'bg-emerald-500/20' : 'bg-emerald-100')
                  : bookPct < 1 ? (isDark ? 'bg-emerald-500/40' : 'bg-emerald-200')
                  : (isDark ? 'bg-emerald-500/70' : 'bg-emerald-400 text-white');
                return (
                  <div
                    key={b.id}
                    title={`${b.name}: ${bookRead}/${b.ch}`}
                    className={`px-1.5 py-0.5 rounded font-sans text-[8px] font-bold ${bgOpacity} ${isDark ? 'text-white/60' : 'text-gray-600'} cursor-default`}
                  >
                    {b.name}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}