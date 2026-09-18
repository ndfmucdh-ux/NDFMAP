import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Share2, Volume2, VolumeX } from "lucide-react";

const HERO_VERSES = [
  { text: "Porque de tal manera amó el Padre al mundo, que ha dado a su Hijo unigénito...", ref: "Juan 3:16", bg: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&q=80", gradient: "from-amber-900/90 to-ndfm-gold/30" },
  { text: "El Señor es mi pastor; nada me faltará.", ref: "Salmos 23:1", bg: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&q=80", gradient: "from-emerald-900/90 to-teal-600/30" },
  { text: "Todo lo puedo en Cristo que me fortalece.", ref: "Filipenses 4:13", bg: "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=900&q=80", gradient: "from-indigo-900/90 to-violet-600/30" },
  { text: "No temas, porque yo estoy contigo; no desmayes, porque yo soy tu el Padre.", ref: "Isaías 41:10", bg: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900&q=80", gradient: "from-sky-900/90 to-blue-600/30" },
  { text: "Confía en el Señor de todo tu corazón, y no te apoyes en tu propia prudencia.", ref: "Proverbios 3:5", bg: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=900&q=80", gradient: "from-rose-900/90 to-pink-600/30" },
];

export default function BibleHeroVerse() {
  const [current, setCurrent] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrent(c => (c + 1) % HERO_VERSES.length), 8000);
    return () => clearInterval(timer);
  }, []);

  const verse = HERO_VERSES[current];

  const speak = () => {
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(`${verse.text} ${verse.ref}`);
    u.lang = "es-ES"; u.rate = 0.85;
    u.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  };

  const share = () => {
    const text = `"${verse.text}"\n— ${verse.ref}`;
    if (navigator.share) navigator.share({ title: "Versículo — NDFM", text }).catch(() => {});
    else { navigator.clipboard.writeText(text); alert("Versículo copiado"); }
  };

  return (
    <div className="relative rounded-3xl overflow-hidden mb-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <img src={verse.bg} alt="" className="w-full h-[280px] md:h-[340px] object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-t ${verse.gradient}`} />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[4px] mb-3">Versículo Destacado</p>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="font-serif font-bold text-white text-[20px] md:text-[30px] leading-snug max-w-[600px] mb-3"
            >
              "{verse.text}"
            </motion.p>
            <p className="font-sans text-ndfm-gold-light text-[12px] font-bold tracking-wider">{verse.ref}</p>
            <div className="flex gap-2 mt-5">
              <button onClick={speak} className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white font-sans text-[11px] font-bold hover:bg-white/20 transition-colors">
                {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />} {speaking ? "Detener" : "Escuchar"}
              </button>
              <button onClick={share} className="flex items-center gap-1.5 bg-ndfm-gold/90 text-ndfm-dark px-4 py-2 rounded-full font-sans text-[11px] font-bold hover:bg-ndfm-gold transition-colors">
                <Share2 size={13} /> Compartir
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {HERO_VERSES.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-ndfm-gold w-6' : 'bg-white/40 hover:bg-white/60'}`} />
        ))}
      </div>

      {/* Arrows */}
      <button onClick={() => setCurrent(c => (c - 1 + HERO_VERSES.length) % HERO_VERSES.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white hover:bg-black/50 transition-colors">
        <ChevronLeft size={16} />
      </button>
      <button onClick={() => setCurrent(c => (c + 1) % HERO_VERSES.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white hover:bg-black/50 transition-colors">
        <ChevronRight size={16} />
      </button>
    </div>
  );
}