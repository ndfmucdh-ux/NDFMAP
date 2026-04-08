import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

export default function PrayerConnect() {
  const navigate = useNavigate();
  return (
    <section className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
      <div className="max-w-[700px] mx-auto text-center">
        <div className="w-12 h-12 rounded-full bg-ndfm-gold/15 flex items-center justify-center mx-auto mb-6">
          <Heart size={22} className="text-ndfm-gold" />
        </div>
        <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4">ORACIÓN</span>
        <h2 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(26px,4vw,40px)" }}>¿Necesitas Oración?</h2>
        <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
        <p className="font-serif text-white/60 text-[16px] leading-[1.9] mb-8">
          Creemos en el poder de la oración intercesora. Comparte tu petición y nuestro equipo orará contigo.
        </p>
        <button onClick={() => { navigate("/peticiones"); window.scrollTo({ top: 0 }); }} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-10 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
          <Heart size={16} /> Enviar Petición de Oración
        </button>
      </div>
    </section>
  );
}