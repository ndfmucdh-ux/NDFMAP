import { motion } from "framer-motion";
import { Calendar, Users, TrendingUp, MapPin } from "lucide-react";

export default function EventStatsBar({ totalEvents, upcomingCount, totalCapacity }) {
  const stats = [
    { icon: Calendar, value: totalEvents, label: "Eventos Creados", color: "text-ndfm-gold", bg: "bg-ndfm-gold/10" },
    { icon: TrendingUp, value: upcomingCount, label: "Próximos", color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { icon: Users, value: totalCapacity > 0 ? totalCapacity.toLocaleString() : "∞", label: "Capacidad Total", color: "text-sky-400", bg: "bg-sky-400/10" },
    { icon: MapPin, value: "Multi", label: "Campus", color: "text-purple-400", bg: "bg-purple-400/10" },
  ];

  return (
    <section className="py-12 px-4 bg-gradient-to-r from-ndfm-gold/5 via-amber-500/8 to-ndfm-gold/5 border-y border-ndfm-gold/10">
      <div className="max-w-[900px] mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
              <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mx-auto mb-2`}>
                <s.icon size={20} className={s.color} />
              </div>
              <p className="font-serif font-black text-white text-[26px] leading-none">{s.value}</p>
              <p className="font-sans text-white/35 text-[10px] font-bold tracking-[1px] uppercase mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}