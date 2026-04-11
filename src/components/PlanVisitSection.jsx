import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Clock, Calendar } from "lucide-react";

export default function PlanVisitSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="visita" ref={ref} className="pb-16 pt-4 lg:py-12 px-6 lg:px-20 bg-ndfm-dark">
      <div className={`max-w-[1000px] mx-auto bg-ndfm-surface border border-[rgba(209,171,92,0.25)] rounded-3xl overflow-hidden transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
        <div className="grid lg:grid-cols-2">
          <div className="relative h-[300px] lg:h-auto overflow-hidden">
            <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&q=80" alt="Iglesia" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-[rgba(15,13,11,0.45)]" />
          </div>
          <div className="p-10 flex flex-col justify-center">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4">PLANEA TU VISITA</span>
            <h2 className="font-serif font-bold text-white text-[28px] mb-6 leading-tight">Ven y conoce<br />la familia NDFM</h2>
            <div className="space-y-4 mb-8">
              {[
                { Icon: Calendar, text: "Domingos — Servicio Principal" },
                { Icon: Clock, text: "11:00 AM" },
                { Icon: MapPin, text: "Michigan, Estados Unidos" },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-white/65 font-sans text-[14px]">
                  <Icon size={16} className="text-ndfm-gold flex-shrink-0" />
                  {text}
                </div>
              ))}
            </div>
            <button onClick={() => { navigate("/onboarding"); window.scrollTo({ top: 0 }); }} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all w-fit">
              Quiero Visitar →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}