import { useNavigate } from "react-router-dom";
import { MapPin, Clock, Calendar, ArrowRight } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";

export default function PlanVisitSection() {
  const navigate = useNavigate();

  return (
    <section id="visita" className="py-4 lg:py-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
      <div className="relative rounded-2xl lg:rounded-[2rem] overflow-hidden border border-[rgba(209,171,92,0.25)] shadow-xl group">
        <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1400&q=80" alt="Iglesia" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/95 via-[#171411]/80 to-[#171411]/40" />
        
        <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-5">
          <div className="flex-1">
            <span className="inline-flex items-center gap-1.5 bg-ndfm-gold/20 text-ndfm-gold font-sans text-[9px] font-bold tracking-[2px] uppercase px-3 py-1.5 rounded-full border border-ndfm-gold/30 mb-3">
              PLANEA TU VISITA
            </span>
            <h3 className="font-serif font-bold text-white text-[22px] md:text-[26px] leading-tight mb-4">
              Ven y conoce la familia NDFM
            </h3>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mb-5">
              {[
                { Icon: Calendar, text: "Power Sundays" },
                { Icon: Clock, text: "11:00 AM" },
                { Icon: MapPin, text: "1601 Arboretum Dr SE 304, Grand Rapids, MI 49546" },
              ].map(({ Icon, text }) => (
                <span key={text} className="flex items-center gap-1.5 text-white/60 font-sans text-[12px]">
                  <Icon size={13} className="text-ndfm-gold" /> {text}
                </span>
              ))}
            </div>
            <button onClick={() => { navigate("/onboarding"); window.scrollTo({ top: 0 }); }} className="inline-flex min-h-11 items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-[transform,background-color,box-shadow] active:scale-[0.97] motion-reduce:transition-none" aria-label="Planear mi visita a Nación de Fe Michigan">
              Quiero Visitar <ArrowRight size={14} />
            </button>
          </div>
          <UcdhWatermark className="absolute bottom-3 right-3 w-10 h-10 z-0" />
        </div>
      </div>
    </section>
  );
}