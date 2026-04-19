import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Shield, Users, GraduationCap, Smartphone, Volume2 } from "lucide-react";

const TOPICS = [
  {
    id: "ansiedad", icon: Heart, label: "Ansiedad", color: "rose",
    gradient: "from-rose-500/20 to-pink-500/10", border: "border-rose-400/20",
    verses: [
      { ref: "Filipenses 4:6-7", text: "Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias." },
      { ref: "1 Pedro 5:7", text: "Echando toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros." },
      { ref: "Mateo 6:34", text: "No os afanéis por el día de mañana, porque el día de mañana traerá su afán." },
    ]
  },
  {
    id: "identidad", icon: Shield, label: "Identidad", color: "violet",
    gradient: "from-violet-500/20 to-purple-500/10", border: "border-violet-400/20",
    verses: [
      { ref: "Salmos 139:14", text: "Te alabaré; porque formidables, maravillosas son tus obras." },
      { ref: "Efesios 2:10", text: "Porque somos hechura suya, creados en Cristo Jesús para buenas obras." },
      { ref: "Gálatas 2:20", text: "Con Cristo estoy juntamente crucificado, y ya no vivo yo, mas vive Cristo en mí." },
    ]
  },
  {
    id: "relaciones", icon: Users, label: "Relaciones", color: "teal",
    gradient: "from-teal-500/20 to-emerald-500/10", border: "border-teal-400/20",
    verses: [
      { ref: "1 Corintios 13:4", text: "El amor es sufrido, es benigno; el amor no tiene envidia." },
      { ref: "Proverbios 17:17", text: "En todo tiempo ama el amigo, Y es como un hermano en tiempo de angustia." },
      { ref: "Colosenses 3:13", text: "Soportándoos unos a otros, y perdonándoos unos a otros si alguno tuviere queja contra otro." },
    ]
  },
  {
    id: "presion", icon: GraduationCap, label: "Presión", color: "sky",
    gradient: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/20",
    verses: [
      { ref: "Josué 1:9", text: "Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes." },
      { ref: "Isaías 40:31", text: "Los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas." },
      { ref: "2 Timoteo 1:7", text: "Porque no nos ha dado Dios espíritu de cobardía, sino de poder, de amor y de dominio propio." },
    ]
  },
  {
    id: "redes", icon: Smartphone, label: "Redes", color: "amber",
    gradient: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/20",
    verses: [
      { ref: "Romanos 12:2", text: "No os conforméis a este siglo, sino transformaos por medio de la renovación de vuestro entendimiento." },
      { ref: "Salmos 101:3", text: "No pondré delante de mis ojos cosa injusta." },
      { ref: "Colosenses 3:2", text: "Poned la mira en las cosas de arriba, no en las de la tierra." },
    ]
  },
];

const ICON_COLORS = {
  rose: "text-rose-400", violet: "text-violet-400", teal: "text-teal-400", sky: "text-sky-400", amber: "text-amber-400"
};

export default function BibleLifeTopics({ isDark, bgCard }) {
  const [selected, setSelected] = useState(null);

  const speakVerse = (text, ref) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${text}. ${ref}`);
    u.lang = "es-ES"; u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className={`rounded-3xl p-6 border transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-rose-500/15 shadow-[0_0_20px_rgba(244,63,94,0.06)]' : 'bg-white border-rose-200/40 shadow-lg'}`}>
      <h3 className="font-serif font-bold text-[18px] mb-1 flex items-center gap-2">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 3 }}>
          <Heart size={18} className="text-rose-400" />
        </motion.div>
        Biblia para la Vida Real
      </h3>
      <p className={`font-sans text-[12px] mb-4 ${isDark ? 'text-white/50' : 'text-gray-500'}`}>
        Versos para lo que estás viviendo hoy
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {TOPICS.map(t => {
          const Icon = t.icon;
          const active = selected?.id === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSelected(active ? null : t)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-sans text-[11px] font-bold transition-all border ${
                active
                  ? `bg-gradient-to-br ${t.gradient} ${t.border} ${ICON_COLORS[t.color]}`
                  : isDark ? 'bg-white/5 border-white/8 text-white/60 hover:border-white/15' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon size={13} /> {t.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-3">
              {selected.verses.map((v, i) => (
                <motion.div
                  key={v.ref}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.03] border-white/8' : 'bg-gray-50 border-gray-100'}`}
                >
                  <p className={`font-serif text-[15px] leading-relaxed mb-2 ${isDark ? 'text-white/85' : 'text-gray-800'}`}>
                    "{v.text}"
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`font-sans text-[11px] font-bold ${ICON_COLORS[selected.color]}`}>{v.ref}</span>
                    <button onClick={() => speakVerse(v.text, v.ref)} className={`p-1.5 rounded-full ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-200'} transition-colors`}>
                      <Volume2 size={13} className="text-ndfm-gold" />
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