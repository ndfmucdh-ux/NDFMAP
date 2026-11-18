import { motion } from "framer-motion";
import { Clock, MapPin, Edit, Trash2, QrCode } from "lucide-react";
import { parseISO } from "date-fns";

const ES_MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

export default function EventTileCard({ ev, i, isAdmin, registering, registeredEvents, onSelect, onRegister, onEdit, onDelete, onQr, catColors }) {
  let d;
  try { d = parseISO(ev.date); } catch { d = new Date(); }
  const catGrad = catColors[ev.category] || catColors.General;
  const registered = registeredEvents.includes(ev.id);

  return (
    <motion.div key={ev.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={() => onSelect(ev)}
      className="group bg-calm-paper text-calm-ink border border-calm-line rounded-[1.75rem] overflow-hidden cursor-pointer hover:border-calm-sage transition-colors duration-300 relative">
      <div className="relative h-[210px] overflow-hidden">
        <img src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-[1.2s] ease-out" style={{ objectPosition: 'center 30%' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        {/* Date badge sits on the photo, so it is dark with light text (same as the other photo captions) */}
        <div className="absolute top-5 left-5 bg-black/60 backdrop-blur-md border border-white/25 rounded-2xl p-3.5 text-center min-w-[64px]">
          <p className="font-sans text-[9px] font-bold text-on-image uppercase leading-none tracking-wider">{ES_MONTHS[d.getMonth()]?.slice(0,3)}</p>
          <p className="font-serif font-black text-on-image text-[28px] leading-none mt-1">{d.getDate()}</p>
        </div>
        <div className={`absolute top-5 right-5 bg-gradient-to-r ${catGrad} text-on-image font-sans text-[9px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full`}>
          {ev.category}
        </div>
        {isAdmin && !String(ev.id).startsWith("s") && !String(ev.id).startsWith("breeze_") && (
          <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity z-10">
            <button aria-label="Editar evento" onClick={(e) => { e.stopPropagation(); onEdit(ev); }} className="w-9 h-9 bg-black/60 border border-white/25 rounded-full flex items-center justify-center text-on-image hover:bg-black/80"><Edit size={14}/></button>
            <button aria-label="Eliminar evento" onClick={(e) => { e.stopPropagation(); onDelete(ev.id); }} className="w-9 h-9 bg-red-600 rounded-full flex items-center justify-center text-on-primary hover:bg-red-700"><Trash2 size={14}/></button>
          </div>
        )}
      </div>
      <div className="p-7">
        <h3 className="font-serif font-bold text-calm-ink text-[19px] mb-4 group-hover:text-calm-sage transition-colors duration-300 leading-tight">{ev.title}</h3>
        <div className="space-y-3 mb-5">
          {ev.time && <p className="flex items-center gap-2.5 font-sans text-[12px] text-calm-muted"><Clock size={13} className="text-calm-sage shrink-0" /> {ev.time}</p>}
          {ev.location && <p className="flex items-center gap-2.5 font-sans text-[12px] text-calm-muted"><MapPin size={13} className="text-calm-sage shrink-0" /> {ev.location}</p>}
        </div>
        {ev.description && <p className="font-sans text-[13px] text-calm-muted line-clamp-2 leading-[1.7]">{ev.description}</p>}
        <div className="mt-6 pt-5 border-t border-calm-line flex items-center justify-between">
          <button onClick={(e) => { e.stopPropagation(); onRegister(ev); }} disabled={registering === ev.id || registered}
            className={`font-sans text-[12px] font-bold px-5 min-h-11 rounded-full transition-colors duration-300 ${registered ? 'bg-calm-sand text-calm-sage border border-calm-sage' : 'bg-calm-sage text-calm-paper hover:bg-calm-ink'}`}>
            {registering === ev.id ? '...' : registered ? '✓ Registrado' : 'Registrarme'}
          </button>
          <button aria-label="QR Check-In" onClick={(e) => { e.stopPropagation(); onQr(ev); }} className="min-h-11 min-w-11 flex items-center justify-center text-calm-muted hover:text-calm-sage transition-colors rounded-xl hover:bg-calm-sand" title="QR Check-In"><QrCode size={16}/></button>
        </div>
      </div>
    </motion.div>
  );
}