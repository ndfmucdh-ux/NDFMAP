import { motion } from "framer-motion";
import ModalPortal from "@/components/shared/ModalPortal";
import { Calendar, MapPin, QrCode, X } from "lucide-react";
import EventShareActions from '@/components/events/EventShareActions';
import { addDays, format, parseISO, isValid } from 'date-fns';

const CAT_COLORS = { "Adoración": "from-purple-500 to-indigo-600", "Jóvenes": "from-cyan-500 to-blue-600", "Familia": "from-amber-500 to-orange-600", "Celebración": "from-pink-500 to-rose-600", "Discipulado": "from-emerald-500 to-teal-600", "Matrimonios": "from-red-500 to-pink-600", "General": "from-slate-500 to-gray-600", "Breeze": "from-blue-500 to-indigo-500", "Iglesia": "from-teal-500 to-cyan-600" };

export default function EventDetailModal({ event, registering, registeredEvents, onClose, onRegister, onQr }) {
  if (!event) return null;
  const day = parseISO(event.date || '');
  const dates = isValid(day) ? `${format(day, 'yyyyMMdd')}/${format(addDays(day, 1), 'yyyyMMdd')}` : '';
  const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&details=${encodeURIComponent([event.description, event.time].filter(Boolean).join('\n'))}&location=${encodeURIComponent(event.location || '')}&dates=${dates}`;

  return (
    <ModalPortal>
    <div className="fixed inset-0 z-[150] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl max-w-[600px] w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
        {(event.image_url || event.image) && (
          <div className="h-52 w-full relative shrink-0">
            <img src={event.image_url || event.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
            <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white"><X size={18}/></button>
          </div>
        )}
        <div className="p-8 overflow-y-auto space-y-6">
          {!(event.image_url || event.image) && <button onClick={onClose} aria-label="Cerrar evento" className="min-h-11 flex items-center gap-2 ml-auto"><X size={18} /> Cerrar</button>}
          <div>
            <div className={`inline-flex bg-gradient-to-r ${CAT_COLORS[event.category] || CAT_COLORS.General} text-white font-sans text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3`}>{event.category}</div>
            <h3 className="font-serif font-black text-white text-[28px] mb-3">{event.title}</h3>
            <div className="flex flex-wrap gap-4 font-sans text-[13px] text-white/70">
              <span className="flex items-center gap-1.5"><Calendar size={14} className="text-ndfm-gold" /> {event.date} {event.time}</span>
              {event.location && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-ndfm-gold" /> {event.location}</span>}
            </div>
          </div>
          {event.description && <p className="font-serif text-[15px] text-white/80 leading-relaxed">{event.description}</p>}
          <EventShareActions event={event} />
          <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
            <button onClick={() => onRegister(event)} disabled={registering === event.id || registeredEvents.includes(event.id)}
              className={`flex justify-center items-center gap-2 py-3.5 rounded-full font-sans font-bold text-[13px] transition-all ${registeredEvents.includes(event.id) ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-ndfm-gold text-ndfm-dark shadow-gold hover:bg-ndfm-gold-light'}`}>
              {registering === event.id ? 'Registrando...' : registeredEvents.includes(event.id) ? '✓ Ya estás registrado' : 'Registrarme'}
            </button>
            <div className="flex gap-3">
              <a href={googleCalUrl} target="_blank" rel="noopener noreferrer" className="flex-1 flex justify-center items-center gap-2 py-3 rounded-full border border-ndfm-gold/40 text-ndfm-gold font-sans font-bold text-[12px] hover:bg-ndfm-gold hover:text-ndfm-dark transition-all"><Calendar size={14} /> Google Cal</a>
              <button onClick={() => { onQr(event); onClose(); }} className="flex-1 flex justify-center items-center gap-2 py-3 rounded-full border border-white/20 text-white/60 font-sans font-bold text-[12px] hover:border-ndfm-gold/40 hover:text-ndfm-gold transition-all"><QrCode size={14} /> QR Check-In</button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
    </ModalPortal>
  );
}