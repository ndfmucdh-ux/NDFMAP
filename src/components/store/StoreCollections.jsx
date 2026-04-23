import { motion } from "framer-motion";
import { Gift, BookOpen, Heart, Music, Gem, Palette } from "lucide-react";

const COLLECTIONS = [
  { id: "new-believer", name: "Kit Nuevo Creyente", desc: "Todo para tus primeros pasos de fe", icon: Gift, gradient: "from-amber-500/15 to-yellow-500/5", border: "border-amber-500/20", text: "text-amber-400", glow: "rgba(245,158,11,0.15)" },
  { id: "devotional", name: "Devoción Diaria", desc: "Diarios, guías y recursos de oración", icon: BookOpen, gradient: "from-sky-500/15 to-blue-500/5", border: "border-sky-500/20", text: "text-sky-400", glow: "rgba(56,189,248,0.15)" },
  { id: "worship", name: "Esenciales de Adoración", desc: "Para líderes y equipos de worship", icon: Music, gradient: "from-purple-500/15 to-indigo-500/5", border: "border-purple-500/20", text: "text-purple-400", glow: "rgba(168,85,247,0.15)" },
  { id: "jewelry", name: "Joyería Sagrada", desc: "Símbolos de fe hechos a mano", icon: Gem, gradient: "from-rose-500/15 to-pink-500/5", border: "border-rose-500/20", text: "text-rose-400", glow: "rgba(251,113,133,0.15)" },
  { id: "art", name: "Arte Sagrado", desc: "Impresiones de edición limitada y originales", icon: Palette, gradient: "from-emerald-500/15 to-teal-500/5", border: "border-emerald-500/20", text: "text-emerald-400", glow: "rgba(52,211,153,0.15)" },
  { id: "mission", name: "Equipo de Misiones", desc: "Ropa y herramientas listas para alcance", icon: Heart, gradient: "from-orange-500/15 to-red-500/5", border: "border-orange-500/20", text: "text-orange-400", glow: "rgba(251,146,60,0.15)" },
];

export default function StoreCollections({ onSelectCollection }) {
  return (
    <section className="py-24 px-4 md:px-6 bg-ndfm-dark">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/60 uppercase mb-3">CURADAS CON PROPÓSITO</span>
          <h2 className="font-serif font-black text-white text-[32px] md:text-[44px] leading-tight mb-4">
            Jornadas de <span className="bg-gradient-to-r from-ndfm-gold to-amber-300 bg-clip-text text-transparent">Fe</span>
          </h2>
          <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold/50 to-transparent mx-auto mb-6" />
          <p className="font-serif text-white/40 text-[15px] max-w-[500px] mx-auto">
            Colecciones curadas para cada temporada de tu caminar espiritual.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {COLLECTIONS.map((c, i) => (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              whileHover={{ scale: 1.04, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectCollection?.(c.id)}
              className={`bg-gradient-to-br ${c.gradient} border ${c.border} rounded-2xl p-6 text-left transition-all duration-300 group relative overflow-hidden`}
            >
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `radial-gradient(circle at 30% 50%, ${c.glow}, transparent 70%)` }} />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:bg-white/10 group-hover:scale-110 transition-all duration-300">
                  <c.icon size={20} className={c.text} />
                </div>
                <h3 className="font-serif font-bold text-white text-[17px] mb-1 group-hover:text-ndfm-gold transition-colors">{c.name}</h3>
                <p className="font-sans text-white/40 text-[12px]">{c.desc}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}