import { useNavigate } from "react-router-dom";
import { Heart, BookOpen } from "lucide-react";

export default function PrayerDevotionalTile() {
  const navigate = useNavigate();
  const go = (href) => { navigate(href); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-3 lg:py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="grid grid-cols-2 gap-3">
        {/* Prayer */}
        <button
          onClick={() => go("/oracion")}
          className="relative rounded-2xl overflow-hidden border border-[rgba(209,171,92,0.2)] h-[160px] md:h-[200px] group text-left"
        >
          <img
            src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
          <div className="relative z-10 flex flex-col justify-end h-full p-4">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/20 flex items-center justify-center mb-2">
              <Heart size={18} className="text-ndfm-gold" />
            </div>
            <h3 className="font-serif font-bold text-white text-[16px] md:text-[18px] leading-tight">Oración</h3>
            <p className="font-sans text-white/50 text-[10px] mt-0.5 line-clamp-2">Peticiones y círculos de intercesión</p>
          </div>
        </button>

        {/* Devotional */}
        <button
          onClick={() => go("/devocionales")}
          className="relative rounded-2xl overflow-hidden border border-[rgba(209,171,92,0.2)] h-[160px] md:h-[200px] group text-left"
        >
          <img
            src="https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=600&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
          <div className="relative z-10 flex flex-col justify-end h-full p-4">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/20 flex items-center justify-center mb-2">
              <BookOpen size={18} className="text-ndfm-gold" />
            </div>
            <h3 className="font-serif font-bold text-white text-[16px] md:text-[18px] leading-tight">Devocional</h3>
            <p className="font-sans text-white/50 text-[10px] mt-0.5 line-clamp-2">Reflexiones diarias para tu fe</p>
          </div>
        </button>
      </div>
    </section>
  );
}