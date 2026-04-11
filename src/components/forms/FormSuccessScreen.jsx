import { CheckCircle, X, PartyPopper } from "lucide-react";
import { motion } from "framer-motion";

export default function FormSuccessScreen({ form, onClose }) {
  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-6" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[400px] w-full text-center shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-lg"
        >
          <CheckCircle size={40} className="text-white" />
        </motion.div>

        <h3 className="font-serif font-black text-white text-[24px] mb-2">¡Enviado!</h3>
        <p className="font-sans text-[14px] text-white/60 mb-2">
          {form.confirmation_message || "Tu formulario ha sido recibido con éxito. Nos pondremos en contacto contigo pronto."}
        </p>
        <p className="font-sans text-[11px] text-white/30 mb-8">{form.title}</p>

        <button onClick={onClose}
          className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
          Continuar
        </button>
      </motion.div>
    </div>
  );
}