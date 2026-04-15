import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";

export default function QuienesSomosSection() {
  const navigate = useNavigate();

  return (
    <section className="py-4 lg:py-12 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="relative rounded-2xl lg:rounded-[2rem] overflow-hidden group border border-white/8 hover:border-ndfm-gold/30 transition-all duration-500 shadow-2xl">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=80"
            alt="Quiénes Somos"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0806] via-[#0A0806]/70 to-[#0A0806]/30" />
        </div>

        {/* Content — compact on mobile */}
        <div className="relative z-10 px-5 md:px-12 py-8 md:py-16">
          <div className="max-w-[700px]">
            <span className="inline-block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-2 md:mb-4">
              QUIÉNES SOMOS
            </span>
            <h2 className="font-serif font-black text-white text-[24px] md:text-[40px] leading-[1.1] mb-3 md:mb-5">
              Una iglesia que discipula Naciones
            </h2>
            <p className="font-serif text-white/70 text-[13px] md:text-[17px] leading-relaxed mb-4 md:mb-6">
              Nación de Fe Michigan es una iglesia hispana en el corazón de Michigan, comprometida con revelar el corazón del Padre a cada generación. Somos parte de la Red Apostólica Nación de Fe y también fundadores de la red Apostólica UCDH.
            </p>
            <blockquote className="border-l-4 border-ndfm-gold pl-3 md:pl-4 py-1.5 md:py-2 mb-5 md:mb-8">
              <p className="font-serif italic text-ndfm-gold-light text-[13px] md:text-[16px] leading-relaxed">
                "Porque todos los que son guiados por el Espíritu de Dios, estos son hijos de Dios."
              </p>
              <cite className="font-sans text-[10px] text-white/40 mt-1 block not-italic tracking-wider">— Romanos 8:14-17</cite>
            </blockquote>
          </div>
          
          {/* Circular team button on mobile, full button on desktop */}
          <button
            onClick={() => { navigate("/equipo-ministerial"); window.scrollTo(0, 0); }}
            className="hidden md:inline-flex items-center gap-2 bg-ndfm-gold/15 hover:bg-ndfm-gold text-ndfm-gold hover:text-ndfm-dark border border-ndfm-gold/40 font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all duration-300 shadow-lg hover:shadow-gold"
          >
            Conoce Nuestro Equipo <Users size={16} />
          </button>
          <button
            onClick={() => { navigate("/equipo-ministerial"); window.scrollTo(0, 0); }}
            className="md:hidden flex items-center gap-3"
          >
            <div className="w-11 h-11 rounded-full border-2 border-ndfm-gold/50 overflow-hidden shadow-gold shrink-0">
              <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=60" alt="Team" className="w-full h-full object-cover" />
            </div>
            <span className="font-sans font-bold text-[13px] text-ndfm-gold">Nuestro Equipo →</span>
          </button>
        </div>
      </div>
    </section>
  );
}