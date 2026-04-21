import { useState } from "react";
import { QrCode, CheckCircle, Copy, X, Shield, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

/**
 * EventCheckinQR — Generates a unique check-in QR for an event.
 * Staff scans the QR → opens check-in URL → awards Puntos de Fe.
 * 
 * The QR encodes: /checkin-event?event_id=XXX&event_title=YYY
 * That page handles the actual check-in + points award.
 */
export default function EventCheckinQR({ event, onClose }) {
  const [copied, setCopied] = useState(false);

  const checkinUrl = `${window.location.origin}/checkin-event?event_id=${encodeURIComponent(event.id)}&event_title=${encodeURIComponent(event.title)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(checkinUrl)}&color=D1AB5C&bgcolor=171411`;

  const copyLink = () => {
    navigator.clipboard.writeText(checkinUrl);
    setCopied(true);
    toast.success("Enlace copiado");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[380px] w-full text-center shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 flex items-center justify-center">
            <Shield size={18} className="text-ndfm-gold" />
          </div>
        </div>
        <h3 className="font-serif font-bold text-white text-[20px] mb-1">Check-In QR</h3>
        <p className="font-sans text-[12px] text-white/50 mb-1">{event.title}</p>
        <p className="font-sans text-[10px] text-ndfm-gold/60 mb-5">
          {event.date} {event.time && `· ${event.time}`}
        </p>

        {/* QR Code */}
        <div className="notranslate bg-white p-5 rounded-2xl inline-block mx-auto mb-5 shadow-lg" translate="no">
          <img
            src={qrUrl}
            alt="Check-In QR"
            className="w-[220px] h-[220px] object-contain"
          />
        </div>

        {/* Info Badge */}
        <div className="bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-xl p-3 mb-5 flex items-center gap-3">
          <Award size={16} className="text-ndfm-gold shrink-0" />
          <p className="font-sans text-[11px] text-white/70 text-left">
            Los asistentes escanean este código para registrar su asistencia y recibir <span className="text-ndfm-gold font-bold">+25 Puntos de Fe</span>.
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={copyLink}
            className="w-full flex items-center justify-center gap-2 bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-full transition-all"
          >
            {copied ? <><CheckCircle size={14} /> ¡Copiado!</> : <><Copy size={14} /> Copiar Enlace de Check-In</>}
          </button>
          <button
            onClick={onClose}
            className="w-full text-white/40 hover:text-white font-sans text-[12px] py-2 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </motion.div>
    </div>
  );
}