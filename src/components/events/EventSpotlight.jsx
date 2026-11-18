import { motion } from "framer-motion";
import { Star, Clock, MapPin, ArrowRight, Loader2 } from "lucide-react";
import { parseISO, format } from "date-fns";

const ES_MONTHS_SHORT = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const CAT_COLORS = { "Adoración": "from-purple-500 to-indigo-600", "Jóvenes": "from-cyan-500 to-blue-600", "Familia": "from-amber-500 to-orange-600", "Celebración": "from-pink-500 to-rose-600", "Discipulado": "from-emerald-500 to-teal-600", "Matrimonios": "from-red-500 to-pink-600", "Conferencia": "from-violet-500 to-purple-600", "Retiro": "from-teal-500 to-cyan-600", "Outreach": "from-orange-500 to-amber-600", "General": "from-slate-500 to-gray-600" };

export default function EventSpotlight({ events, onSelect, onRegister, isRegistered, registering }) {
  return (
    <section className="py-20 px-4 md:px-6 bg-ndfm-deeper">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-12">
          <span className="font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/60 uppercase mb-3 block">
            <Star size={10} className="inline mr-1 fill-ndfm-gold/40 text-ndfm-gold/40" /> DESTACADOS
          </span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px]">Eventos Imperdibles</h2>
          <div className="w-12 h-[2px] bg-ndfm-gold/40 mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.slice(0, 4).map((ev, i) => {
            let d;
            try { d = parseISO(ev.date); } catch { d = new Date(); }
            const grad = CAT_COLORS[ev.category] || CAT_COLORS.General;
            const registered = isRegistered(ev);
            const isLoading = registering === ev.id;

            return (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                whileHover={{ y: -6 }}
                onClick={() => onSelect(ev)}
                className="group relative rounded-[2rem] overflow-hidden cursor-pointer shadow-[0_20px_60px_rgba(0,0,0,0.4)] bg-ndfm-surface border border-white/8 hover:border-ndfm-gold/30 transition-all"
              >
                <div className="relative h-[220px] overflow-hidden">
                  <img src={ev.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80"} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-black/40 to-transparent" />
                  {/* Date Badge */}
                  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/25 rounded-2xl p-3 text-center min-w-[56px]">
                    <p className="font-sans text-[9px] font-black text-on-image uppercase leading-none">{ES_MONTHS_SHORT[d.getMonth()]}</p>
                    <p className="font-serif font-black text-on-image text-[28px] leading-none mt-0.5">{d.getDate()}</p>
                  </div>
                  <div className={`absolute top-4 right-4 bg-gradient-to-r ${grad} text-white font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg`}>
                    {ev.category || "General"}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-serif font-bold text-white text-[20px] leading-tight mb-3 group-hover:text-ndfm-gold transition-colors">{ev.title}</h3>
                  <div className="flex items-center gap-4 font-sans text-[12px] text-white/50 mb-4">
                    {ev.time && <span className="flex items-center gap-1"><Clock size={12} className="text-ndfm-gold/60" /> {ev.time}</span>}
                    {ev.location && <span className="flex items-center gap-1"><MapPin size={12} className="text-ndfm-gold/60" /> {ev.location}</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={(e) => { e.stopPropagation(); onRegister(ev); }}
                      disabled={registered || isLoading}
                      className={`font-sans text-[12px] font-bold px-5 py-2 rounded-full transition-all ${registered ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-ndfm-gold text-ndfm-dark shadow-gold hover:bg-ndfm-gold-light hover:scale-105 active:scale-95"}`}
                    >
                      {isLoading ? <Loader2 size={14} className="animate-spin" /> : registered ? "✓ Registrado" : "Registrarme"}
                    </button>
                    <span className="font-sans text-[11px] text-white/30 flex items-center gap-1">
                      Ver detalles <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}