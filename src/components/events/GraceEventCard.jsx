import { motion } from "framer-motion";
import { Clock, MapPin, Edit, Trash2, Loader2 } from "lucide-react";
import { parseISO } from "date-fns";

const ES_MONTHS_SHORT = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const CAT_COLORS = { "Adoración": "from-purple-500 to-indigo-600", "Jóvenes": "from-cyan-500 to-blue-600", "Familia": "from-amber-500 to-orange-600", "Celebración": "from-pink-500 to-rose-600", "Discipulado": "from-emerald-500 to-teal-600", "Matrimonios": "from-red-500 to-pink-600", "Conferencia": "from-violet-500 to-purple-600", "Retiro": "from-teal-500 to-cyan-600", "Outreach": "from-orange-500 to-amber-600", "General": "from-slate-500 to-gray-600" };

export default function GraceEventCard({ event: ev, index, onSelect, onRegister, isRegistered, registering, isAdmin, onDelete }) {
  let d;
  try { d = parseISO(ev.date); } catch { d = new Date(); }
  const grad = CAT_COLORS[ev.category] || CAT_COLORS.General;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.06, 0.5), duration: 0.5 }}
      whileHover={{ y: -8 }}
      onClick={() => onSelect(ev)}
      className="group bg-ndfm-surface border border-white/8 rounded-[1.5rem] overflow-hidden cursor-pointer hover:border-ndfm-gold/30 hover:shadow-[0_20px_60px_rgba(0,0,0,0.4)] transition-all duration-500"
    >
      <div className="relative h-[200px] overflow-hidden">
        <img src={ev.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" style={{ objectPosition: 'center 30%' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
        {/* Date Badge */}
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 text-center shadow-xl min-w-[50px]">
          <p className="font-sans text-[8px] font-black text-ndfm-gold-deep uppercase leading-none">{ES_MONTHS_SHORT[d.getMonth()]}</p>
          <p className="font-serif font-black text-ndfm-dark text-[24px] leading-none mt-0.5">{d.getDate()}</p>
        </div>
        <div className={`absolute top-4 right-4 bg-gradient-to-r ${grad} text-white font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg`}>
          {ev.category || "General"}
        </div>
        {isAdmin && ev.id && !String(ev.id).startsWith("s") && (
          <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button onClick={(e) => { e.stopPropagation(); onSelect(ev); }} className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg"><Edit size={13} /></button>
            <button onClick={(e) => { e.stopPropagation(); onDelete?.(ev.id); }} className="w-8 h-8 bg-red-500/90 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg"><Trash2 size={13} /></button>
          </div>
        )}
      </div>
      <div className="p-5">
        <h3 className="font-serif font-bold text-white text-[18px] leading-tight mb-2 group-hover:text-ndfm-gold transition-colors">{ev.title}</h3>
        <div className="space-y-1.5 mb-4">
          {ev.time && <p className="flex items-center gap-2 font-sans text-[12px] text-white/50"><Clock size={12} className="text-ndfm-gold/50 shrink-0" /> {ev.time}</p>}
          {ev.location && <p className="flex items-center gap-2 font-sans text-[12px] text-white/50"><MapPin size={12} className="text-ndfm-gold/50 shrink-0" /> {ev.location}</p>}
        </div>
        {ev.description && <p className="font-sans text-[12px] text-white/35 line-clamp-2 leading-relaxed mb-4">{ev.description}</p>}
        <div className="pt-3 border-t border-white/5">
          <button
            onClick={(e) => { e.stopPropagation(); onRegister(ev); }}
            disabled={isRegistered || registering}
            className={`w-full font-sans text-[12px] font-bold py-2.5 rounded-xl transition-all ${isRegistered ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" : "bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/25 hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.02] active:scale-[0.98]"}`}
          >
            {registering ? <Loader2 size={14} className="animate-spin mx-auto" /> : isRegistered ? "✓ Registrado" : "Registrarme →"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}