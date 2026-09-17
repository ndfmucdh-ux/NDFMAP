import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { Search, X, Clock, Play } from "lucide-react";
import SermonExpandableCard from "../components/sermons/SermonExpandableCard";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const SERMON_FALLBACKS = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=700&q=80",
  "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
];

/**
 * Network-filtered sermon page.
 * Props:
 *   network: "ucdh" | "fcd"
 *   title, subtitle, heroImage, accentColor, questId
 */
export default function SermonesRed({ network, title, subtitle, heroImage, accentColor = "ndfm-gold", questId }) {
  const { user } = useAuth();
  const isAdmin = ["admin", "super_admin", "master_admin"].includes(user?.role);
  const [sermons, setSermons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [categories, setCategories] = useState(["Todos"]);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    base44.entities.Sermon.list("-created_date", 500).then(all => {
      // Filter by network: only include matching network + explicitly "shared"
      const filtered = all.filter(s => s.network === network || s.network === "shared");
      setSermons(filtered);

      const cats = new Set(["Todos"]);
      filtered.forEach(s => { if (s.category) cats.add(s.category); });
      setCategories(Array.from(cats));
      setLoading(false);
    });
  }, [network]);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const q = searchQuery.toLowerCase();
  const filtered = sermons
    .filter(s => activeCategory === "Todos" || s.category === activeCategory)
    .filter(s => !q || s.title?.toLowerCase().includes(q) || s.speaker?.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q));

  const featured = sermons.find(s => s.featured);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover opacity-30 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <div className="hidden lg:block mb-4"><BackButton /></div>
          <span className={`inline-block font-sans text-[10px] font-black tracking-[4px] text-${accentColor} uppercase mb-3`}>
            {network === "fcd" ? "RED APOSTÓLICA FCD" : "AWAKEN APOSTOLIC NETWORK"} · MENSAJES
          </span>
          <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(28px, 6vw, 56px)", lineHeight: 1.05 }}>
            {title}
          </h1>
          <div className={`w-10 h-1 bg-${accentColor} mx-auto mb-4 rounded-full`} />
          <p className="font-serif text-white/60 text-[15px] md:text-[18px] leading-relaxed max-w-[600px] mx-auto">{subtitle}</p>
        </div>
      </section>

      {/* Daily Quest */}
      <div className="px-6 lg:px-20 max-w-[1200px] mx-auto pt-6">
        <MinistryDailyQuest
          ministryId={questId || `sermones-${network}`}
          questTitle="Mensaje del Día"
          questDescription="Escucha un mensaje de la red y reflexiona sobre lo que el Padre te habla"
          xpReward={25}
        />
      </div>

      {/* Featured */}
      {featured && !q && (
        <section className="py-10 px-6 lg:px-20 bg-ndfm-deeper">
          <div className="max-w-[1200px] mx-auto">
            <span className={`block font-sans text-[10px] font-bold tracking-[3px] text-${accentColor} uppercase mb-5`}>MENSAJE DESTACADO</span>
            <div className="grid lg:grid-cols-2 gap-8 bg-ndfm-surface border border-white/10 rounded-3xl overflow-hidden">
              <div className="relative h-[260px] lg:h-auto overflow-hidden group">
                <img src={featured.thumbnail || SERMON_FALLBACKS[0]} alt={featured.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className={`w-16 h-16 rounded-full bg-${accentColor}/90 flex items-center justify-center shadow-lg`}>
                    <Play size={24} className="text-ndfm-dark ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="p-8 flex flex-col justify-center">
                {featured.series && <span className={`inline-block font-sans text-[9px] font-bold text-${accentColor} bg-${accentColor}/10 px-3 py-1 rounded-full mb-3 w-fit`}>{featured.series}</span>}
                <h3 className="font-serif font-bold text-white text-[24px] mb-2 leading-tight">{featured.title}</h3>
                <p className={`font-sans font-bold text-${accentColor} text-[13px] mb-1`}>{featured.speaker}</p>
                <div className="flex items-center gap-3 text-white/40 font-sans text-[12px]">
                  <span>{featured.date}</span>
                  {featured.duration && <><span>·</span><span className="flex items-center gap-1"><Clock size={11} />{featured.duration}</span></>}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search + Filters */}
      <div className="px-6 lg:px-20 py-6 bg-ndfm-dark border-b border-white/5">
        <div className="max-w-[1200px] mx-auto space-y-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por título, predicador o serie..."
              className="w-full pl-11 pr-10 py-3 font-serif text-[14px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"><X size={14} /></button>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all ${
                  cat === activeCategory ? `bg-${accentColor} text-ndfm-dark border-${accentColor}` : "text-white/55 border-white/20 hover:border-white/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sermon Grid */}
      <section ref={ref} className="py-14 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {searchQuery && (
                <p className="font-sans text-[13px] text-white/40 mb-6">
                  {filtered.length} resultado{filtered.length !== 1 ? "s" : ""} para "<span className="text-ndfm-gold">{searchQuery}</span>"
                </p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((s, i) => (
                  <div key={s.id} className={`${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} transition-all duration-300`} style={{ transitionDelay: `${Math.min(i * 60, 600)}ms` }}>
                    <SermonExpandableCard
                      s={s}
                      idx={i}
                      isAdmin={isAdmin}
                      onUpdated={(updated) => setSermons(prev => prev.map(x => x.id === updated.id ? updated : x))}
                    />
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="col-span-3 text-center py-16">
                    <Search size={40} className="text-white/15 mx-auto mb-4" />
                    <p className="font-serif text-white/35 text-[18px]">No se encontraron mensajes.</p>
                    <button onClick={() => { setSearchQuery(""); setActiveCategory("Todos"); }} className="mt-3 font-sans text-[12px] text-ndfm-gold hover:underline">Limpiar búsqueda</button>
                  </div>
                )}
              </div>
              <p className="font-sans text-[11px] text-white/20 text-center mt-10">
                {sermons.length} mensajes en la red {network === "fcd" ? "FCD" : "Awaken"}
              </p>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}