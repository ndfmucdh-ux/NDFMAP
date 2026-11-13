import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ChevronRight, Church } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";
import { MINISTRY_CATALOG, ministryIdentity } from '@/components/ministry/ministryCatalog';
import { isHiddenDestination } from '@/components/navigation/navigationVisibility';

const STATIC_MINISTRIES = [
  { name: "SuperKids", href: "/superkids", image_url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", description: "Ministerio infantil" },
  { name: "YouthVerse", href: "/youthverse", image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", description: "Ministerio juvenil" },
  { name: "Hijas del Rey", href: "/hijas-del-rey", image_url: "https://images.unsplash.com/photo-1609220136736-443140cffec6?w=700&q=80", description: "Mujeres" },
  { name: "Hijos del Rey", href: "/hijos-del-rey", image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", description: "Hombres" },
];

export default function MinistryGrid() {
  const [ministries, setMinistries] = useState(MINISTRY_CATALOG.map(m => ({ ...m, image_url: m.heroImage })));
  const [showAll, setShowAll] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    base44.entities.Ministerio.list("-created_date", 50).then(data => {
      setMinistries([...MINISTRY_CATALOG.map(m => ({ ...m, image_url: data.find(item => ministryIdentity(item.href)?.id === m.id)?.image_url || m.heroImage })), ...data.filter(m => !ministryIdentity(m.href) && !isHiddenDestination(m.href))]);
    }).catch(() => {});
  }, []);

  const visible = showAll ? ministries : ministries.slice(0, 4);
  const fallbackImage = 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80';

  return (
    <section className="py-3 lg:py-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="bg-gradient-to-br from-ndfm-deeper to-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl lg:rounded-[2rem] p-4 md:p-8 shadow-xl overflow-hidden relative">
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-ndfm-gold/8 rounded-full blur-3xl pointer-events-none" />
        <UcdhWatermark className="absolute bottom-3 right-3 w-12 h-12 z-0" />
        
        <div className="flex items-center justify-between mb-5 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
              <Church size={16} className="text-ndfm-gold" />
            </div>
            <div>
              <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px]">FAMILIA NDFM</span>
              <h3 className="font-serif font-bold text-white text-[18px] leading-tight">Ministerios</h3>
            </div>
          </div>
          <button onClick={() => { navigate("/ministerios-hub"); window.scrollTo({ top: 0 }); }} className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-1">
            Ver todos <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 relative z-10">
          {visible.map(m => (
            <button type="button" key={m.name} onClick={() => { navigate(m.href); window.scrollTo({ top: 0 }); }}
              className="relative w-full min-h-[170px] md:min-h-[235px] bg-ndfm-deeper border border-white/10 hover:border-ndfm-gold/30 rounded-xl overflow-hidden text-left group">
              <img src={m.image_url || fallbackImage} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ndfm-deeper via-ndfm-deeper/35 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3 md:p-5">
                <p className="font-serif font-bold text-white text-[17px] md:text-[23px] leading-tight">{m.name}</p>
                <p className="font-sans text-[11px] text-white/85 mt-1 line-clamp-2">{m.description}</p>
              </div>
            </button>
          ))}
        </div>

        {ministries.length > 4 && !showAll && (
          <button onClick={() => setShowAll(true)} className="w-full mt-3 py-2.5 rounded-xl bg-white/5 border border-white/8 hover:border-ndfm-gold/30 font-sans text-[11px] font-bold text-white/50 hover:text-ndfm-gold transition-all relative z-10">
            Ver más ministerios
          </button>
        )}
      </div>
    </section>
  );
}