import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Eye, EyeOff, CheckCircle2, RotateCcw, ChevronDown, Star } from "lucide-react";

const MEMORIZE_VERSES = [
  { ref: "Josué 1:9", text: "Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu el Padre estará contigo en dondequiera que vayas." },
  { ref: "Filipenses 4:13", text: "Todo lo puedo en Cristo que me fortalece." },
  { ref: "Salmos 23:1", text: "Jehová es mi pastor; nada me faltará." },
  { ref: "Romanos 8:28", text: "Y sabemos que a los que aman al Padre, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados." },
  { ref: "Proverbios 3:5-6", text: "Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, y él enderezará tus veredas." },
  { ref: "Isaías 41:10", text: "No temas, porque yo estoy contigo; no desmayes, porque yo soy tu el Padre que te esfuerzo; siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia." },
  { ref: "Jeremías 29:11", text: "Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis." },
];

export default function BibleVerseMemorizer({ isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [verseIdx, setVerseIdx] = useState(0);
  const [hiddenWords, setHiddenWords] = useState([]);
  const [completed, setCompleted] = useState(false);
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem("ndfm_memorize_streak") || "0"));

  const verse = MEMORIZE_VERSES[verseIdx];
  const words = verse.text.split(" ");

  const hideNextBatch = () => {
    const visible = words.map((_, i) => i).filter(i => !hiddenWords.includes(i));
    if (visible.length <= 2) {
      setCompleted(true);
      const ns = streak + 1;
      setStreak(ns);
      localStorage.setItem("ndfm_memorize_streak", String(ns));
      return;
    }
    const toHide = [];
    const shuffled = [...visible].sort(() => Math.random() - 0.5);
    const count = Math.max(1, Math.ceil(visible.length * 0.25));
    for (let i = 0; i < count && i < shuffled.length; i++) toHide.push(shuffled[i]);
    setHiddenWords([...hiddenWords, ...toHide]);
  };

  const reset = () => {
    setHiddenWords([]); setCompleted(false);
  };

  const nextVerse = () => {
    setVerseIdx((verseIdx + 1) % MEMORIZE_VERSES.length);
    reset();
  };

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-fuchsia-500/15 shadow-[0_0_25px_rgba(217,70,239,0.06)]' : 'bg-white border-fuchsia-200/40 shadow-lg'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 3 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500/25 to-pink-500/15 border border-fuchsia-400/25 flex items-center justify-center">
            <Zap size={18} className="text-fuchsia-400" />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Memorizar Versículos</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>Esconde palabras progresivamente · {streak} memorizados</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-fuchsia-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <div className="px-6 pb-6 space-y-4">
              {/* Verse selector */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {(() => {
                  const MEM_COLORS = [
                    { bg: "from-fuchsia-500/20 to-pink-500/10", border: "border-fuchsia-400/30", text: "text-fuchsia-400" },
                    { bg: "from-violet-500/20 to-purple-500/10", border: "border-violet-400/30", text: "text-violet-400" },
                    { bg: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/30", text: "text-sky-400" },
                    { bg: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/30", text: "text-amber-400" },
                    { bg: "from-emerald-500/20 to-teal-500/10", border: "border-emerald-400/30", text: "text-emerald-400" },
                    { bg: "from-rose-500/20 to-pink-500/10", border: "border-rose-400/30", text: "text-rose-400" },
                    { bg: "from-indigo-500/20 to-blue-500/10", border: "border-indigo-400/30", text: "text-indigo-400" },
                  ];
                  return MEMORIZE_VERSES.map((v, i) => {
                    const mc = MEM_COLORS[i % MEM_COLORS.length];
                    return (
                      <button key={v.ref} onClick={() => { setVerseIdx(i); reset(); }}
                        className={`px-3 py-1.5 rounded-lg font-sans text-[9px] font-bold whitespace-nowrap transition-all border bg-gradient-to-r ${mc.bg} ${mc.border} ${
                          i === verseIdx ? `${mc.text} shadow-md ring-1 ring-current/20` : `${mc.text} opacity-50 hover:opacity-100`
                        }`}>
                        {v.ref}
                      </button>
                    );
                  });
                })()}
              </div>

              <p className="font-sans text-[10px] font-bold text-fuchsia-400 uppercase tracking-wider">{verse.ref}</p>

              {completed ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-6">
                  <Star size={36} className="text-ndfm-gold mx-auto mb-3" />
                  <p className={`font-serif font-bold text-[20px] mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>¡Memorizado! 🎉</p>
                  <p className={`font-sans text-[12px] mb-4 ${isDark ? 'text-white/50' : 'text-gray-500'}`}>Racha: {streak} versículos</p>
                  <div className="flex gap-2 justify-center">
                    <button onClick={reset} className="px-4 py-2 rounded-xl font-sans text-[12px] font-bold border border-fuchsia-400/30 text-fuchsia-400 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 transition-all">
                      <RotateCcw size={12} className="inline mr-1" /> Otra vez
                    </button>
                    <button onClick={nextVerse} className="px-4 py-2 rounded-xl font-sans text-[12px] font-bold bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark shadow-gold hover:shadow-gold-lg transition-all">
                      Siguiente versículo →
                    </button>
                  </div>
                </motion.div>
              ) : (
                <>
                  <div className={`p-5 rounded-2xl border ${isDark ? 'bg-fuchsia-500/5 border-fuchsia-500/15' : 'bg-fuchsia-50/50 border-fuchsia-200/30'}`}>
                    <p className="font-serif text-[17px] leading-relaxed">
                      {words.map((w, i) => (
                        <span key={i}>
                          {hiddenWords.includes(i) ? (
                            <span className={`inline-block px-2 py-0.5 mx-0.5 rounded-md border-b-2 ${isDark ? 'border-fuchsia-500/40 bg-fuchsia-500/10' : 'border-fuchsia-300 bg-fuchsia-100/50'}`}>
                              <span className="invisible">{w}</span>
                            </span>
                          ) : (
                            <span className={isDark ? 'text-white/90' : 'text-gray-800'}>{w}</span>
                          )}{" "}
                        </span>
                      ))}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`font-sans text-[10px] ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
                      {hiddenWords.length}/{words.length} palabras ocultas
                    </span>
                    <div className="flex gap-2">
                      {hiddenWords.length > 0 && (
                        <button onClick={reset} className={`px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold border transition-all ${isDark ? 'border-white/10 text-white/50' : 'border-gray-200 text-gray-500'}`}>
                          <Eye size={12} className="inline mr-1" /> Mostrar
                        </button>
                      )}
                      <button onClick={hideNextBatch}
                        className="px-4 py-1.5 rounded-lg font-sans text-[11px] font-bold bg-gradient-to-r from-fuchsia-500/15 to-pink-500/10 border border-fuchsia-400/30 text-fuchsia-400 hover:from-fuchsia-500/25 transition-all">
                        <EyeOff size={12} className="inline mr-1" /> Ocultar más
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}