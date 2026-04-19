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

// Organized by theological/biblical category
const BOOK_SECTIONS = [
  { label: "Pentateuco", color: "from-amber-500/20 to-yellow-500/10 border-amber-400/20", text: "text-amber-400",
    books: [
      { id: 1, name: "Génesis", ch: 50 }, { id: 2, name: "Éxodo", ch: 40 }, { id: 3, name: "Levítico", ch: 27 },
      { id: 4, name: "Números", ch: 36 }, { id: 5, name: "Deuteronomio", ch: 34 },
    ]},
  { label: "Históricos", color: "from-sky-500/20 to-blue-500/10 border-sky-400/20", text: "text-sky-400",
    books: [
      { id: 6, name: "Josué", ch: 24 }, { id: 7, name: "Jueces", ch: 21 }, { id: 8, name: "Rut", ch: 4 },
      { id: 9, name: "1 Samuel", ch: 31 }, { id: 10, name: "2 Samuel", ch: 24 }, { id: 11, name: "1 Reyes", ch: 22 },
      { id: 12, name: "2 Reyes", ch: 25 }, { id: 13, name: "1 Crónicas", ch: 29 }, { id: 14, name: "2 Crónicas", ch: 36 },
      { id: 15, name: "Esdras", ch: 10 }, { id: 16, name: "Nehemías", ch: 13 }, { id: 17, name: "Ester", ch: 10 },
    ]},
  { label: "Poéticos", color: "from-violet-500/20 to-purple-500/10 border-violet-400/20", text: "text-violet-400",
    books: [
      { id: 18, name: "Job", ch: 42 }, { id: 19, name: "Salmos", ch: 150 }, { id: 20, name: "Proverbios", ch: 31 },
      { id: 21, name: "Eclesiastés", ch: 12 }, { id: 22, name: "Cantares", ch: 8 },
    ]},
  { label: "Profetas Mayores", color: "from-rose-500/20 to-pink-500/10 border-rose-400/20", text: "text-rose-400",
    books: [
      { id: 23, name: "Isaías", ch: 66 }, { id: 24, name: "Jeremías", ch: 52 }, { id: 25, name: "Lamentaciones", ch: 5 },
      { id: 26, name: "Ezequiel", ch: 48 }, { id: 27, name: "Daniel", ch: 12 },
    ]},
  { label: "Profetas Menores", color: "from-orange-500/20 to-red-500/10 border-orange-400/20", text: "text-orange-400",
    books: [
      { id: 28, name: "Oseas", ch: 14 }, { id: 29, name: "Joel", ch: 3 }, { id: 30, name: "Amós", ch: 9 },
      { id: 31, name: "Abdías", ch: 1 }, { id: 32, name: "Jonás", ch: 4 }, { id: 33, name: "Miqueas", ch: 7 },
      { id: 34, name: "Nahúm", ch: 3 }, { id: 35, name: "Habacuc", ch: 3 }, { id: 36, name: "Sofonías", ch: 3 },
      { id: 37, name: "Hageo", ch: 2 }, { id: 38, name: "Zacarías", ch: 14 }, { id: 39, name: "Malaquías", ch: 4 },
    ]},
  { label: "Evangelios", color: "from-emerald-500/20 to-teal-500/10 border-emerald-400/20", text: "text-emerald-400",
    books: [
      { id: 40, name: "Mateo", ch: 28 }, { id: 41, name: "Marcos", ch: 16 }, { id: 42, name: "Lucas", ch: 24 },
      { id: 43, name: "Juan", ch: 21 },
    ]},
  { label: "Historia de la Iglesia", color: "from-teal-500/20 to-cyan-500/10 border-teal-400/20", text: "text-teal-400",
    books: [
      { id: 44, name: "Hechos", ch: 28 },
    ]},
  { label: "Epístolas Paulinas", color: "from-indigo-500/20 to-blue-500/10 border-indigo-400/20", text: "text-indigo-400",
    books: [
      { id: 45, name: "Romanos", ch: 16 }, { id: 46, name: "1 Corintios", ch: 16 }, { id: 47, name: "2 Corintios", ch: 13 },
      { id: 48, name: "Gálatas", ch: 6 }, { id: 49, name: "Efesios", ch: 6 }, { id: 50, name: "Filipenses", ch: 4 },
      { id: 51, name: "Colosenses", ch: 4 }, { id: 52, name: "1 Tesalonicenses", ch: 5 }, { id: 53, name: "2 Tesalonicenses", ch: 3 },
      { id: 54, name: "1 Timoteo", ch: 6 }, { id: 55, name: "2 Timoteo", ch: 4 }, { id: 56, name: "Tito", ch: 3 },
      { id: 57, name: "Filemón", ch: 1 },
    ]},
  { label: "Epístolas Generales", color: "from-fuchsia-500/20 to-pink-500/10 border-fuchsia-400/20", text: "text-fuchsia-400",
    books: [
      { id: 58, name: "Hebreos", ch: 13 }, { id: 59, name: "Santiago", ch: 5 }, { id: 60, name: "1 Pedro", ch: 5 },
      { id: 61, name: "2 Pedro", ch: 3 }, { id: 62, name: "1 Juan", ch: 5 }, { id: 63, name: "2 Juan", ch: 1 },
      { id: 64, name: "3 Juan", ch: 1 }, { id: 65, name: "Judas", ch: 1 },
    ]},
  { label: "Profecía", color: "from-red-500/20 to-orange-500/10 border-red-400/20", text: "text-red-400",
    books: [
      { id: 66, name: "Apocalipsis", ch: 22 },
    ]},
];

const TESTAMENT_BOOKS = {
  old: BOOK_SECTIONS.slice(0, 5).flatMap(s => s.books),
  new: BOOK_SECTIONS.slice(5).flatMap(s => s.books),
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

          {/* Book grid by theological category */}
          <div className="space-y-3">
            {BOOK_SECTIONS.map(section => {
              let secRead = 0, secTotal = 0;
              section.books.forEach(b => { secTotal += b.ch; for (let c = 1; c <= b.ch; c++) { if (progress[`${b.id}-${c}`]) secRead++; } });
              const secPct = secTotal > 0 ? Math.round((secRead / secTotal) * 100) : 0;
              return (
                <div key={section.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`font-sans text-[10px] font-bold uppercase tracking-wider ${section.text}`}>{section.label}</span>
                    <span className={`font-sans text-[9px] font-bold ${isDark ? 'text-white/25' : 'text-gray-400'}`}>{secPct}%</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {section.books.map(b => {
                      let bookRead = 0;
                      for (let c = 1; c <= b.ch; c++) { if (progress[`${b.id}-${c}`]) bookRead++; }
                      const bookPct = b.ch > 0 ? bookRead / b.ch : 0;
                      return (
                        <div
                          key={b.id}
                          title={`${b.name}: ${bookRead}/${b.ch}`}
                          className={`px-3 py-1.5 rounded-xl font-sans text-[11px] font-bold cursor-default transition-all border bg-gradient-to-r ${section.color} ${
                            bookPct >= 1 ? `${section.text} shadow-md ring-1 ring-current/20` : bookPct > 0 ? `${section.text} opacity-70` : `${isDark ? 'text-white/40' : 'text-gray-500'} opacity-50`
                          }`}
                        >
                          {b.name}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}