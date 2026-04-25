import { motion } from "framer-motion";
import { Mail, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function FcdContactSection() {
  const navigate = useNavigate();
  return (
    <section className="py-20 px-4 md:px-6 bg-ndfm-deeper">
      <div className="max-w-[800px] mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-purple-400 uppercase mb-3">CONECTA CON LA RED</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[36px] leading-tight mb-4">¿Quieres ser parte de la Red FCD?</h2>
          <div className="w-16 h-1 bg-purple-400 mx-auto rounded-full mb-6" />
          <p className="font-serif text-white/50 text-[15px] leading-relaxed mb-10 max-w-[550px] mx-auto">
            Si deseas afiliar tu iglesia a la Red Apostólica "El Diseño de Hijos del Padre" o deseas más información, contáctanos.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => { navigate('/multi-site-fcd'); window.scrollTo(0,0); }}
            className="flex items-center justify-center gap-2 bg-purple-500/15 border border-purple-500/25 hover:bg-purple-500/25 text-purple-300 font-sans font-bold text-[13px] px-8 py-3.5 rounded-xl transition-all">
            <Globe size={16} /> Hub Multi-Site FCD
          </button>
          <a href="mailto:info@naciondefe.com"
            className="flex items-center justify-center gap-2 bg-purple-500 hover:bg-purple-400 text-white font-sans font-bold text-[13px] px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-purple-500/20">
            <Mail size={16} /> Contactar
          </a>
        </div>
      </div>
    </section>
  );
}