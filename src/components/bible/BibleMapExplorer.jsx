import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ChevronDown, ExternalLink } from "lucide-react";

const BIBLE_LOCATIONS = [
  { name: "Jerusalén", desc: "Centro espiritual de Israel, lugar del templo y la crucifixión", lat: 31.7683, lng: 35.2137, refs: ["Salmos 122:6", "Lucas 19:41"], emoji: "🏛️" },
  { name: "Belén", desc: "Lugar de nacimiento de Jesús y del Rey David", lat: 31.7054, lng: 35.2024, refs: ["Miqueas 5:2", "Lucas 2:4"], emoji: "⭐" },
  { name: "Nazaret", desc: "Donde Jesús creció y comenzó su ministerio", lat: 32.7019, lng: 35.3032, refs: ["Lucas 4:16", "Mateo 2:23"], emoji: "🏠" },
  { name: "Mar de Galilea", desc: "Jesús caminó sobre las aguas y llamó a sus discípulos", lat: 32.8231, lng: 35.5831, refs: ["Mateo 14:25", "Marcos 1:16"], emoji: "🌊" },
  { name: "Monte Sinaí", desc: "Donde Moisés recibió los Diez Mandamientos", lat: 28.5396, lng: 33.9752, refs: ["Éxodo 19:20", "Éxodo 34:29"], emoji: "⛰️" },
  { name: "Río Jordán", desc: "Donde Jesús fue bautizado por Juan el Bautista", lat: 31.8369, lng: 35.5504, refs: ["Mateo 3:13", "Josué 3:17"], emoji: "💧" },
  { name: "Egipto", desc: "Refugio de la familia de Jesús y esclavitud de Israel", lat: 26.8206, lng: 30.8025, refs: ["Mateo 2:14", "Éxodo 12:41"], emoji: "🏜️" },
  { name: "Babilonia", desc: "Lugar del exilio de Israel, símbolo profético", lat: 32.5363, lng: 44.4209, refs: ["Daniel 1:1", "Salmos 137:1"], emoji: "🏰" },
  { name: "Getsemaní", desc: "El jardín donde Jesús oró antes de la crucifixión", lat: 31.7794, lng: 35.2402, refs: ["Mateo 26:36", "Lucas 22:44"], emoji: "🌿" },
  { name: "Damasco", desc: "Conversión de Pablo camino a esta ciudad", lat: 33.5138, lng: 36.2765, refs: ["Hechos 9:3", "Hechos 22:6"], emoji: "⚡" },
];

export default function BibleMapExplorer({ isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-teal-500/15 shadow-[0_0_25px_rgba(20,184,166,0.06)]' : 'bg-white border-teal-200/40 shadow-lg'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500/25 to-cyan-500/15 border border-teal-400/25 flex items-center justify-center"
          >
            <MapPin size={18} className="text-teal-400" />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Mapa Bíblico</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>Explora los lugares de la Biblia</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-teal-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="overflow-hidden">
            <div className="px-6 pb-6 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {BIBLE_LOCATIONS.map((loc, i) => {
                  const LOC_COLORS = ["from-teal-500/20 to-cyan-500/10 border-teal-400/25", "from-amber-500/20 to-yellow-500/10 border-amber-400/25", "from-violet-500/20 to-purple-500/10 border-violet-400/25", "from-rose-500/20 to-pink-500/10 border-rose-400/25", "from-sky-500/20 to-blue-500/10 border-sky-400/25", "from-emerald-500/20 to-green-500/10 border-emerald-400/25", "from-orange-500/20 to-red-500/10 border-orange-400/25", "from-indigo-500/20 to-blue-500/10 border-indigo-400/25", "from-lime-500/20 to-green-500/10 border-lime-400/25", "from-fuchsia-500/20 to-pink-500/10 border-fuchsia-400/25"];
                  const LOC_TEXT = ["text-teal-400", "text-amber-400", "text-violet-400", "text-rose-400", "text-sky-400", "text-emerald-400", "text-orange-400", "text-indigo-400", "text-lime-400", "text-fuchsia-400"];
                  const cIdx = i % LOC_COLORS.length;
                  const isActive = selected?.name === loc.name;
                  return (
                  <motion.button
                    key={loc.name}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.2 }}
                    onClick={() => setSelected(isActive ? null : loc)}
                    className={`p-3 rounded-xl border text-left transition-all bg-gradient-to-br ${LOC_COLORS[cIdx]} ${
                      isActive ? 'ring-1 ring-teal-400/50 shadow-lg' : 'hover:shadow-md'
                    }`}
                  >
                    <span className="text-[18px]">{loc.emoji}</span>
                    <p className={`font-sans text-[11px] font-bold mt-1 ${isActive ? LOC_TEXT[cIdx] : isDark ? 'text-white/70' : 'text-gray-700'}`}>{loc.name}</p>
                  </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {selected && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className={`p-4 rounded-2xl border ${isDark ? 'bg-teal-500/8 border-teal-500/15' : 'bg-teal-50 border-teal-200/30'}`}
                  >
                    <p className={`font-serif font-bold text-[16px] mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{selected.emoji} {selected.name}</p>
                    <p className={`font-sans text-[12px] mb-2 ${isDark ? 'text-white/60' : 'text-gray-600'}`}>{selected.desc}</p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {selected.refs.map(r => (
                        <span key={r} className="px-2 py-1 rounded-lg bg-teal-500/15 font-sans text-[10px] font-bold text-teal-400 border border-teal-500/20">{r}</span>
                      ))}
                    </div>
                    <a
                      href={`https://www.google.com/maps/@${selected.lat},${selected.lng},12z`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold text-teal-400 hover:text-teal-300 transition-colors"
                    >
                      <ExternalLink size={11} /> Ver en Google Maps
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}