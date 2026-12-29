import { motion } from "framer-motion";
import { Mail, Globe, MapPin, Megaphone } from "lucide-react";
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
          <p className="font-serif text-white/50 text-[15px] leading-relaxed mb-4 max-w-[550px] mx-auto">
            Si deseas afiliar tu iglesia a la Red Apostólica "El Diseño de Hijos del Padre" o deseas más información, contáctanos.
          </p>

          {/* Slogan */}
          <p className="font-serif font-black text-purple-300 text-[16px] md:text-[18px] tracking-wide mb-3 uppercase">
            "Somos Nación de Fe, ¡Mentes Libres de Gigantes!"
          </p>

          {/* Conference */}
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/15 rounded-full px-5 py-2 mb-6">
            <Megaphone size={14} className="text-purple-400" />
            <span className="font-sans text-[11px] font-bold text-purple-300">Conferencia Anual: Rompiendo los Esquemas 2025</span>
          </div>

          {/* Address */}
          <div className="flex items-center justify-center gap-2 mb-10">
            <MapPin size={14} className="text-purple-400/60 shrink-0" />
            <span className="font-sans text-[12px] text-white/40">Main Campus: 4555 W Irlo Bronson Memorial Hwy, Kissimmee, FL 34746</span>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => { navigate('/multi-site-fcd'); window.scrollTo(0,0); }}
            className="flex items-center justify-center gap-2 bg-purple-500/15 border border-purple-500/25 hover:bg-purple-500/25 text-purple-300 font-sans font-bold text-[13px] px-8 py-3.5 rounded-xl transition-all">
            <Globe size={16} /> Hub Multi-Site FCD
          </button>
          <a href="mailto:info@ndfmichigan.org"
            className="flex items-center justify-center gap-2 bg-purple-500 hover:bg-purple-400 text-white font-sans font-bold text-[13px] px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-purple-500/20">
            <Mail size={16} /> Contactar
          </a>
        </div>
      </div>
    </section>
  );
}