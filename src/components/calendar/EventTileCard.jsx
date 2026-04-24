import { motion } from "framer-motion";
import { Clock, MapPin, Edit, Trash2, QrCode } from "lucide-react";
import { parseISO } from "date-fns";

const ES_MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

export default function EventTileCard({ ev, i, isAdmin, registering, registeredEvents, onSelect, onRegister, onEdit, onDelete, onQr, catColors }) {
  let d;
  try { d = parseISO(ev.date); } catch { d = new Date(); }
  const catGrad = catColors[ev.category] || catColors.General;

  return (
    <motion.div key={ev.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
      onClick={() => onSelect(ev)}
      className="group bg-ndfm-surface border border-white/8 rounded-[1.5rem] overflow-hidden cursor-pointer hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.3)] transition-all duration-500 relative">
      <div className="relative h-[200px] overflow-hidden">
        <img src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 text-center shadow-lg min-w-[60px]">
          <p className="font-sans text-[10px] font-bold text-ndfm-gold-deep uppercase leading-none">{ES_MONTHS[d.getMonth()]?.slice(0,3)}</p>
          <p className="font-serif font-black text-ndfm-dark text-[28px] leading-none mt-0.5">{d.getDate()}</p>
        </div>
        <div className={`absolute top-4 right-4 bg-gradient-to-r ${catGrad} text-white font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg`}>
          {ev.category}
        </div>
        {isAdmin && !ev.id.startsWith("s") && (
          <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button onClick={(e) => { e.stopPropagation(); onEdit(ev); }} className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg"><Edit size={13}/></button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(ev.id); }} className="w-8 h-8 bg-red-500/90 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg"><Trash2 size={13}/></button>
          </div>
        )}
      </div>
      <div className="p-6">
        <h3 className="font-serif font-bold text-white text-[20px] mb-3 group-hover:text-ndfm-gold transition-colors leading-tight">{ev.title}</h3>
        <div className="space-y-2 mb-4">
          {ev.time && <p className="flex items-center gap-2 font-sans text-[12px] text-white/60"><Clock size={13} className="text-ndfm-gold shrink-0" /> {ev.time}</p>}
          {ev.location && <p className="flex items-center gap-2 font-sans text-[12px] text-white/60"><MapPin size={13} className="text-ndfm-gold shrink-0" /> {ev.location}</p>}
        </div>
        {ev.description && <p className="font-sans text-[13px] text-white/40 line-clamp-2 leading-relaxed">{ev.description}</p>}
        <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
          <button onClick={(e) => { e.stopPropagation(); onRegister(ev); }} disabled={registering === ev.id || registeredEvents.includes(ev.id)}
            className={`font-sans text-[12px] font-bold px-4 py-1.5 rounded-full transition-all ${registeredEvents.includes(ev.id) ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-ndfm-gold/15 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark'}`}>
            {registering === ev.id ? '...' : registeredEvents.includes(ev.id) ? '✓ Registrado' : 'Registrarme'}
          </button>
          <button onClick={(e) => { e.stopPropagation(); onQr(ev); }} className="p-2 text-white/30 hover:text-ndfm-gold transition-colors" title="QR Check-In"><QrCode size={16}/></button>
        </div>
      </div>
    </motion.div>
  );
}