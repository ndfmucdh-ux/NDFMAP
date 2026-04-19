import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Hand, Volume2, VolumeX, ChevronDown } from "lucide-react";

const PRAYERS = [
  { theme: "Paz", text: "Señor, te pido paz que sobrepasa todo entendimiento. Guarda mi corazón y mi mente en Cristo Jesús. Ayúdame a confiar en Ti en medio de cada circunstancia. Amén.", verse: "Filipenses 4:7" },
  { theme: "Fortaleza", text: "Padre, dame fuerzas para este día. Que tu poder se perfeccione en mi debilidad. Ayúdame a caminar con valentía sabiendo que Tú estás conmigo. Amén.", verse: "2 Corintios 12:9" },
  { theme: "Gratitud", text: "Gracias Señor por tu amor incondicional. Por cada bendición visible e invisible. Enséñame a dar gracias en toda circunstancia. Amén.", verse: "1 Tesalonicenses 5:18" },
  { theme: "Dirección", text: "Padre celestial, guía mis pasos hoy. Que tu Espíritu Santo me dirija en toda decisión. Confío en que enderezarás mis sendas. Amén.", verse: "Proverbios 3:6" },
  { theme: "Sanidad", text: "Señor, Tú eres mi sanador. Toco tu manto con fe. Sana mi cuerpo, mi mente y mis emociones. En el nombre de Jesús. Amén.", verse: "Jeremías 17:14" },
];

export default function BibleGuidedPrayer({ isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [current, setCurrent] = useState(0);

  const prayer = PRAYERS[current];

  const speak = () => {
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(prayer.text);
    u.lang = "es-ES"; u.rate = 0.8; u.pitch = 0.95;
    u.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  };

  return (
    <div className={`rounded-3xl border transition-colors overflow-hidden mt-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-purple-500/15 shadow-[0_0_20px_rgba(168,85,247,0.06)]' : 'bg-white border-purple-200/40 shadow-lg'}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-violet-500/10 border border-purple-400/20 flex items-center justify-center">
            <Hand size={18} className="text-purple-400" />
          </div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[15px] ${isDark ? 'text-white' : 'text-ndfm-charcoal'}`}>Oración Guiada</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>Después de leer, ora con dirección</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-ndfm-gold transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4">
              {/* Prayer theme selector */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {(() => {
                  const PRAYER_COLORS = [
                    { bg: "from-violet-500/20 to-purple-500/10", border: "border-violet-400/30", text: "text-violet-400" },
                    { bg: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/30", text: "text-sky-400" },
                    { bg: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/30", text: "text-amber-400" },
                    { bg: "from-emerald-500/20 to-teal-500/10", border: "border-emerald-400/30", text: "text-emerald-400" },
                    { bg: "from-rose-500/20 to-pink-500/10", border: "border-rose-400/30", text: "text-rose-400" },
                  ];
                  return PRAYERS.map((p, i) => {
                    const pc = PRAYER_COLORS[i % PRAYER_COLORS.length];
                    return (
                      <button
                        key={p.theme}
                        onClick={() => { setCurrent(i); if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); } }}
                        className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold whitespace-nowrap transition-all border ${
                          i === current
                            ? `bg-gradient-to-r ${pc.bg} ${pc.text} ${pc.border}`
                            : isDark ? `bg-gradient-to-r ${pc.bg} ${pc.text} opacity-50 hover:opacity-100 ${pc.border}` : `bg-gradient-to-r ${pc.bg} ${pc.text} opacity-60 hover:opacity-100 ${pc.border}`
                        }`}
                      >
                        {p.theme}
                      </button>
                    );
                  });
                })()}
              </div>

              {/* Prayer text */}
              <div className={`p-5 rounded-2xl border ${isDark ? 'bg-purple-900/10 border-purple-500/15' : 'bg-purple-50/50 border-purple-200/30'}`}>
                <p className={`font-serif text-[15px] leading-relaxed italic ${isDark ? 'text-white/80' : 'text-gray-700'}`}>
                  "{prayer.text}"
                </p>
                <p className="font-sans text-[11px] text-purple-400 font-bold mt-3">{prayer.verse}</p>
              </div>

              {/* Voice button */}
              <button
                onClick={speak}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-sans text-[12px] font-bold transition-all ${
                  speaking
                    ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                    : 'bg-purple-500/15 text-purple-400 border border-purple-500/30 hover:bg-purple-500/25'
                }`}
              >
                {speaking ? <><VolumeX size={14} /> Detener</> : <><Volume2 size={14} /> Escuchar Oración</>}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}