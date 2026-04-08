import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";

const STATIC_MINISTRIES = [
  { name: "SuperKids", href: "/superkids", image_url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", description: "Ministerio infantil" },
  { name: "YouthVerse", href: "/youthverse", image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", description: "Ministerio juvenil" },
  { name: "Hijas del Rey", href: "/hijas-del-rey", image_url: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80", description: "Mujeres" },
  { name: "Hijos del Rey", href: "/hijos-del-rey", image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", description: "Hombres" },
  { name: "Matrimonios", href: "/matrimonios", image_url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80", description: "Parejas de influencia" },
  { name: "Voluntarios", href: "/voluntarios", image_url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80", description: "Sirve en NDFM" },
];

export default function MinistryGrid() {
  const [ministries, setMinistries] = useState(STATIC_MINISTRIES);

  useEffect(() => {
    base44.entities.Ministerio.list("-created_date", 50).then(data => {
      if (data.length > 0) setMinistries(data);
    }).catch(() => {});
  }, []);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-dark">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">FAMILIA NDFM</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Ministerios</h2>
          </div>
          <button onClick={() => { navigate("/ministerios-hub"); window.scrollTo({ top: 0 }); }} className="hidden md:block font-sans text-[13px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
            Ver todos →
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {ministries.map((m, i) => (
            <div key={m.name} onClick={() => { navigate(m.href); window.scrollTo({ top: 0 }); }} className={`relative rounded-2xl overflow-hidden aspect-square cursor-pointer group ${visible ? "opacity-100 scale-100" : "opacity-0 scale-95"}`} style={{ transitionDelay: `${i * 60}ms`, transition: "opacity 0.5s, transform 0.5s" }}>
              <img src={m.image_url} alt={m.name} className="w-full h-full object-cover group-hover:scale-[1.08] transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.85)] via-[rgba(15,13,11,0.3)] to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="font-serif font-bold text-white text-[13px] leading-tight">{m.name}</p>
                <p className="font-sans text-[10px] text-ndfm-gold/70 line-clamp-1">{m.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}