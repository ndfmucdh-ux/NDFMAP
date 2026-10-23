import { motion } from "framer-motion";
import ModalPortal from "@/components/shared/ModalPortal";
import { X, Calendar, Clock, MapPin, Users, Share2, Loader2, QrCode, ExternalLink } from "lucide-react";
import { parseISO, format } from "date-fns";
import { toast } from "sonner";

const CAT_COLORS = { "Adoración": "from-purple-500 to-indigo-600", "Jóvenes": "from-cyan-500 to-blue-600", "Familia": "from-amber-500 to-orange-600", "Celebración": "from-pink-500 to-rose-600", "Discipulado": "from-emerald-500 to-teal-600", "Matrimonios": "from-red-500 to-pink-600", "Conferencia": "from-violet-500 to-purple-600", "Retiro": "from-teal-500 to-cyan-600", "Outreach": "from-orange-500 to-amber-600", "General": "from-slate-500 to-gray-600" };

export default function EventDetailModal({ event: ev, onClose, onRegister, isRegistered, registering }) {
  const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title)}&details=${encodeURIComponent(ev.description || "")}&location=${encodeURIComponent(ev.location || "")}&dates=${(ev.date || "").replace(/-/g, "")}/${(ev.date || "").replace(/-/g, "")}`;

  const handleShare = async () => {
    const url = `${window.location.origin}/gather?event=${ev.id}`;
    if (navigator.share) {
      navigator.share({ title: ev.title, text: ev.description || "", url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado");
    }
  };

  let d;
  try { d = parseISO(ev.date); } catch { d = new Date(); }
  const grad = CAT_COLORS[ev.category] || CAT_COLORS.General;

  return (
    <ModalPortal>
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl max-w-[650px] w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Hero image */}
        {ev.image_url && (
          <div className="relative h-56 shrink-0">
            <img src={ev.image_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
            <button onClick={onClose} className="absolute top-4 right-4 p-2.5 bg-black/50 hover:bg-black/80 rounded-full text-white transition-colors"><X size={18} /></button>
          </div>
        )}

        <div className="p-8 overflow-y-auto space-y-6">
          {!ev.image_url && <button onClick={onClose} className="self-end text-white/30 hover:text-white"><X size={20} /></button>}

          <div>
            <div className={`inline-flex bg-gradient-to-r ${grad} text-white font-sans text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3`}>{ev.category || "General"}</div>
            <h2 className="font-serif font-black text-white text-[28px] leading-tight mb-4">{ev.title}</h2>
            <div className="flex flex-wrap gap-4 font-sans text-[13px] text-white/60">
              <span className="flex items-center gap-1.5"><Calendar size={14} className="text-ndfm-gold" /> {ev.date}</span>
              {ev.time && <span className="flex items-center gap-1.5"><Clock size={14} className="text-ndfm-gold" /> {ev.time}</span>}
              {ev.location && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-ndfm-gold" /> {ev.location}</span>}
              {ev.capacity && <span className="flex items-center gap-1.5"><Users size={14} className="text-ndfm-gold" /> {ev.capacity} personas</span>}
            </div>
          </div>

          {ev.description && <p className="font-serif text-white/70 text-[15px] leading-relaxed">{ev.description}</p>}

          {/* Map placeholder */}
          {ev.location && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <MapPin size={20} className="text-ndfm-gold shrink-0" />
              <div className="flex-1">
                <p className="font-sans text-[12px] text-white/60 font-bold">{ev.location}</p>
                <a href={`https://maps.google.com/?q=${encodeURIComponent(ev.location)}`} target="_blank" rel="noopener noreferrer" className="font-sans text-[11px] text-ndfm-gold hover:underline flex items-center gap-1">
                  Ver en Google Maps <ExternalLink size={10} />
                </a>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
            <button
              onClick={() => onRegister(ev)}
              disabled={isRegistered || registering}
              className={`w-full flex justify-center items-center gap-2 py-4 rounded-xl font-sans font-bold text-[14px] transition-all ${isRegistered ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark shadow-gold hover:shadow-gold-lg hover:scale-[1.02] active:scale-[0.98]"}`}
            >
              {registering ? <Loader2 size={16} className="animate-spin" /> : isRegistered ? "✓ Ya estás registrado" : "Registrarme Ahora"}
            </button>
            <div className="grid grid-cols-3 gap-3">
              <a href={googleCalUrl} target="_blank" rel="noopener noreferrer" className="flex justify-center items-center gap-2 py-3 rounded-xl border border-ndfm-gold/30 text-ndfm-gold font-sans font-bold text-[11px] hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                <Calendar size={13} /> Google Cal
              </a>
              <button onClick={handleShare} className="flex justify-center items-center gap-2 py-3 rounded-xl border border-white/15 text-white/50 font-sans font-bold text-[11px] hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all">
                <Share2 size={13} /> Compartir
              </button>
              <button className="flex justify-center items-center gap-2 py-3 rounded-xl border border-white/15 text-white/50 font-sans font-bold text-[11px] hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all">
                <QrCode size={13} /> QR
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
    </ModalPortal>
  );
}