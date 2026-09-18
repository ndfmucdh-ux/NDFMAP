import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Smile, Frown, Heart, Sparkles, Volume2, Flame, CloudRain, Sun } from "lucide-react";

const MOODS = [
  {
    id: "triste", label: "Triste", emoji: "😢", icon: CloudRain,
    gradient: "from-blue-600 to-indigo-600", glow: "shadow-[0_0_30px_rgba(99,102,241,0.3)]",
    bg: "from-blue-500/20 to-indigo-500/10", border: "border-blue-400/30", color: "text-blue-400",
    verses: [
      { ref: "Salmos 34:18", text: "Cercano está Jehová a los quebrantados de corazón; y salva a los contritos de espíritu." },
      { ref: "Salmos 147:3", text: "Él sana a los quebrantados de corazón, y venda sus heridas." },
      { ref: "Mateo 5:4", text: "Bienaventurados los que lloran, porque ellos recibirán consolación." },
      { ref: "Isaías 41:10", text: "No temas, porque yo estoy contigo; no desmayes, porque yo soy tu el Padre." },
    ]
  },
  {
    id: "feliz", label: "Feliz", emoji: "😊", icon: Sun,
    gradient: "from-amber-500 to-yellow-500", glow: "shadow-[0_0_30px_rgba(245,158,11,0.3)]",
    bg: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/30", color: "text-amber-400",
    verses: [
      { ref: "Salmos 118:24", text: "Este es el día que hizo Jehová; nos gozaremos y alegraremos en él." },
      { ref: "Filipenses 4:4", text: "Regocijaos en el Señor siempre. Otra vez digo: ¡Regocijaos!" },
      { ref: "Nehemías 8:10", text: "El gozo de Jehová es vuestra fuerza." },
      { ref: "Salmos 16:11", text: "Me mostrarás la senda de la vida; en tu presencia hay plenitud de gozo." },
    ]
  },
  {
    id: "ansioso", label: "Ansioso", emoji: "😰", icon: Flame,
    gradient: "from-rose-500 to-red-500", glow: "shadow-[0_0_30px_rgba(244,63,94,0.3)]",
    bg: "from-rose-500/20 to-red-500/10", border: "border-rose-400/30", color: "text-rose-400",
    verses: [
      { ref: "Filipenses 4:6-7", text: "Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante del Padre." },
      { ref: "1 Pedro 5:7", text: "Echando toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros." },
      { ref: "Salmos 55:22", text: "Echa sobre Jehová tu carga, y él te sustentará." },
      { ref: "Isaías 26:3", text: "Tú guardarás en completa paz a aquel cuyo pensamiento en ti persevera." },
    ]
  },
  {
    id: "agradecido", label: "Agradecido", emoji: "🙏", icon: Heart,
    gradient: "from-emerald-500 to-teal-500", glow: "shadow-[0_0_30px_rgba(16,185,129,0.3)]",
    bg: "from-emerald-500/20 to-teal-500/10", border: "border-emerald-400/30", color: "text-emerald-400",
    verses: [
      { ref: "1 Tesalonicenses 5:18", text: "Dad gracias en todo, porque esta es la voluntad del Padre para con vosotros." },
      { ref: "Salmos 107:1", text: "Alabad a Jehová, porque él es bueno; porque para siempre es su misericordia." },
      { ref: "Colosenses 3:17", text: "Todo lo que hacéis, de palabra o de hecho, hacedlo todo en el nombre del Señor Jesús, dando gracias al Padre." },
      { ref: "Salmos 100:4", text: "Entrad por sus puertas con acción de gracias, por sus atrios con alabanza." },
    ]
  },
];

export default function BibleMoodSelector({ isDark, bgCard }) {
  const [selected, setSelected] = useState(null);

  const speakVerse = (text, ref) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${text}. ${ref}`);
    u.lang = "es-ES"; u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border-violet-500/15 shadow-[0_0_25px_rgba(139,92,246,0.06)]' : 'bg-white border-violet-200/40 shadow-lg'}`}>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/25 to-fuchsia-500/15 border border-violet-400/25 flex items-center justify-center"
          >
            <Sparkles size={18} className="text-violet-400" />
          </motion.div>
          <div>
            <h3 className={`font-serif font-bold text-[18px] ${isDark ? 'text-white' : 'text-gray-900'}`}>¿Cómo te sientes hoy?</h3>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>Versículos para tu estado de ánimo</p>
          </div>
        </div>

        {/* Mood Grid */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {MOODS.map((mood, i) => {
            const Icon = mood.icon;
            const active = selected?.id === mood.id;
            return (
              <motion.button
                key={mood.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => setSelected(active ? null : mood)}
                className={`relative px-2 py-3 rounded-2xl border text-center transition-all overflow-hidden ${
                  active
                    ? `bg-gradient-to-br ${mood.bg} ${mood.border} ${mood.glow}`
                    : isDark ? `bg-gradient-to-br ${mood.bg} ${mood.border} hover:shadow-lg` : `bg-gradient-to-br ${mood.bg} ${mood.border} hover:shadow-md`
                }`}
              >
                <div className="relative z-10 flex flex-col items-center gap-1">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center ${active ? `bg-gradient-to-br ${mood.gradient} shadow-lg` : isDark ? 'bg-white/8' : 'bg-white/60'}`}>
                    <Icon size={16} className={active ? 'text-white' : mood.color} />
                  </div>
                  <span className={`font-sans text-[10px] font-bold ${active ? mood.color : isDark ? 'text-white/65' : 'text-gray-600'}`}>
                    {mood.label}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Verses Area */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className={`px-6 pb-6 space-y-3 border-t ${isDark ? 'border-white/6' : 'border-gray-100'}`}>
              <p className={`font-sans text-[11px] font-bold uppercase tracking-wider pt-4 ${selected.color}`}>
                {selected.emoji} Versículos para cuando estás {selected.label.toLowerCase()}
              </p>
              {selected.verses.map((v, i) => (
                <motion.div
                  key={v.ref}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.08 }}
                  className={`p-4 rounded-2xl border ${isDark ? `bg-gradient-to-r ${selected.bg} ${selected.border}` : `bg-gradient-to-r ${selected.bg} ${selected.border}`}`}
                >
                  <p className={`font-serif text-[14px] leading-relaxed mb-2 ${isDark ? 'text-white/85' : 'text-gray-800'}`}>
                    "{v.text}"
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`font-sans text-[11px] font-bold ${selected.color}`}>{v.ref}</span>
                    <button onClick={() => speakVerse(v.text, v.ref)} className={`p-1.5 rounded-full ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-200'} transition-colors`}>
                      <Volume2 size={13} className={selected.color} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}