import { motion } from "framer-motion";
import { Clock, MapPin, Edit, Trash2, QrCode } from "lucide-react";
import { parseISO } from "date-fns";

const ES_MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

export default function EventTileCard({ ev, i, isAdmin, registering, registeredEvents, onSelect, onRegister, onEdit, onDelete, onQr, catColors }) {
  let d;
  try { d = parseISO(ev.date); } catch { d = new Date(); }
  const catGrad = catColors[ev.category] || catColors.General;

  return (
    <motion.div key={ev.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={() => onSelect(ev)}
      className="group bg-white/[0.03] backdrop-blur-sm border border-white/[0.06] rounded-[1.75rem] overflow-hidden cursor-pointer hover:border-ndfm-gold/30 hover:shadow-[0_16px_56px_rgba(209,171,92,0.08)] transition-all duration-600 relative">
      <div className="relative h-[210px] overflow-hidden">
        <img src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-[1.2s] ease-out" style={{ objectPosition: 'center 30%' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0D0B] via-[#0F0D0B]/30 to-transparent" />
        <div className="absolute top-5 left-5 bg-white/95 backdrop-blur-xl rounded-2xl p-3.5 text-center shadow-[0_4px_20px_rgba(0,0,0,0.15)] min-w-[64px]">
          <p className="font-sans text-[9px] font-bold text-ndfm-gold-deep uppercase leading-none tracking-wider">{ES_MONTHS[d.getMonth()]?.slice(0,3)}</p>
          <p className="font-serif font-black text-ndfm-dark text-[28px] leading-none mt-1">{d.getDate()}</p>
        </div>
        <div className={`absolute top-5 right-5 bg-gradient-to-r ${catGrad} text-white font-sans text-[9px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-[0_2px_12px_rgba(0,0,0,0.25)]`}>
          {ev.category}
        </div>
        {isAdmin && !ev.id.startsWith("s") && (
          <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button onClick={(e) => { e.stopPropagation(); onEdit(ev); }} className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg"><Edit size={13}/></button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(ev.id); }} className="w-8 h-8 bg-red-500/90 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg"><Trash2 size={13}/></button>
          </div>
        )}
      </div>
      <div className="p-7">
        <h3 className="font-serif font-bold text-white text-[19px] mb-4 group-hover:text-ndfm-gold transition-colors duration-300 leading-tight">{ev.title}</h3>
        <div className="space-y-3 mb-5">
          {ev.time && <p className="flex items-center gap-2.5 font-sans text-[12px] text-white/55"><Clock size={13} className="text-ndfm-gold/70 shrink-0" /> {ev.time}</p>}
          {ev.location && <p className="flex items-center gap-2.5 font-sans text-[12px] text-white/55"><MapPin size={13} className="text-ndfm-gold/70 shrink-0" /> {ev.location}</p>}
        </div>
        {ev.description && <p className="font-sans text-[13px] text-white/35 line-clamp-2 leading-[1.7]">{ev.description}</p>}
        <div className="mt-6 pt-5 border-t border-white/[0.04] flex items-center justify-between">
          <button onClick={(e) => { e.stopPropagation(); onRegister(ev); }} disabled={registering === ev.id || registeredEvents.includes(ev.id)}
            className={`font-sans text-[12px] font-bold px-5 py-2 rounded-full transition-all duration-300 ${registeredEvents.includes(ev.id) ? 'bg-green-500/15 text-green-400 border border-green-500/25' : 'bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/25 hover:bg-ndfm-gold hover:text-ndfm-dark hover:shadow-[0_4px_16px_rgba(209,171,92,0.25)]'}`}>
            {registering === ev.id ? '...' : registeredEvents.includes(ev.id) ? '✓ Registrado' : 'Registrarme'}
          </button>
          <button onClick={(e) => { e.stopPropagation(); onQr(ev); }} className="p-2.5 text-white/25 hover:text-ndfm-gold transition-colors rounded-xl hover:bg-white/[0.04]" title="QR Check-In"><QrCode size={16}/></button>
        </div>
      </div>
    </motion.div>
  );
}