import { useNavigate } from "react-router-dom";
import { CheckCircle2, Home, ShoppingBag, Heart } from "lucide-react";
import { motion } from "framer-motion";
import Nav from "../components/Nav";
import Footer from "../components/Footer";

export default function ThankYou() {
  const navigate = useNavigate();

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="flex items-center justify-center min-h-[80vh] px-6">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-[480px] mx-auto"
        >
          {/* Animated check icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 12 }}
            className="w-24 h-24 rounded-full mx-auto mb-8 flex items-center justify-center relative"
            style={{ background: "radial-gradient(circle, rgba(209,171,92,0.2) 0%, transparent 70%)" }}
          >
            <motion.div
              animate={{ boxShadow: ["0 0 0px rgba(209,171,92,0)", "0 0 40px rgba(209,171,92,0.3)", "0 0 0px rgba(209,171,92,0)"] }}
              transition={{ repeat: Infinity, duration: 2.5 }}
              className="w-20 h-20 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/30 flex items-center justify-center"
            >
              <CheckCircle2 size={40} className="text-ndfm-gold" />
            </motion.div>
          </motion.div>

          <h1 className="font-serif font-black text-white text-[28px] md:text-[36px] mb-4">
            ¡Pago Exitoso!
          </h1>
          <p className="font-sans text-white/50 text-[14px] leading-relaxed mb-3">
            Tu transacción ha sido procesada correctamente. Recibirás un correo de confirmación en breve.
          </p>
          <p className="font-serif italic text-ndfm-gold/50 text-[13px] mb-10">
            "El Padre ama al dador alegre" — 2 Corintios 9:7
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all"
            >
              <Home size={16} /> Ir al Inicio
            </button>
            <button
              onClick={() => navigate("/sanctuary")}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all"
            >
              <ShoppingBag size={16} /> Seguir Comprando
            </button>
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}