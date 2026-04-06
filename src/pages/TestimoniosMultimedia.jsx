import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play, X, Video, Image, Mic } from "lucide-react";

const categories = ["Todos", "Video", "Audio", "Foto"];

const testimonios = [
  {
    id: 1,
    type: "Video",
    name: "María González",
    role: "Ministerio de Mujeres",
    title: "Cómo el Padre restauró mi familia",
    thumbnail: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=700&q=80",
    duration: "4:32",
    tag: "Restauración",
    quote: "Llegué quebrantada y sin esperanza. NDFM fue el lugar donde el Padre restauró mi familia y me dio un nuevo propósito.",
  },
  {
    id: 2,
    type: "Audio",
    name: "Carlos Jiménez",
    role: "YouthVerse",
    title: "Mi encuentro con el Padre a los 17",
    thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
    duration: "6:15",
    tag: "Fe",
    quote: "Los jóvenes NDFM me enseñaron que la fe no es aburrida. Encontré mis mejores amigos y encontré al Padre al mismo tiempo.",
  },
  {
    id: 3,
    type: "Video",
    name: "Roberto y Ana Torres",
    role: "Matrimonios de Influencia",
    title: "De la crisis al pacto renovado",
    thumbnail: "https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?w=700&q=80",
    duration: "7:48",
    tag: "Familia",
    quote: "Llegamos como familia sin dirección. Esta iglesia nos dio estructura, comunidad y una fe que ahora transmitimos a nuestros hijos.",
  },
  {
    id: 4,
    type: "Foto",
    name: "José Ramírez",
    role: "Hijos del Rey",
    title: "El diseño del Padre para mi vida",
    thumbnail: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=700&q=80",
    duration: null,
    tag: "Identidad",
    quote: "El discipulado en NDFM transformó mi manera de ver al Padre. Entendí que Él tiene un diseño específico para mi vida.",
  },
  {
    id: 5,
    type: "Video",
    name: "Daniela Morales",
    role: "Hijas del Rey",
    title: "Encontré mi hogar espiritual",
    thumbnail: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=700&q=80",
    duration: "3:20",
    tag: "Comunidad",
    quote: "Nunca imaginé que una iglesia me haría sentir tan bienvenida. Desde el primer domingo sentí que era mi hogar espiritual.",
  },
  {
    id: 6,
    type: "Audio",
    name: "Fernando López",
    role: "SuperKids",
    title: "Mis hijos encontraron su fe",
    thumbnail: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=700&q=80",
    duration: "5:02",
    tag: "Familia",
    quote: "Mis hijos encontraron un lugar donde amar al Padre es divertido y genuino. El ministerio de niños cambió nuestra familia.",
  },
];

const tagColors = {
  Restauración: "bg-purple-900/30 text-purple-300",
  Fe: "bg-blue-900/30 text-blue-300",
  Familia: "bg-green-900/30 text-green-300",
  Identidad: "bg-amber-900/30 text-amber-300",
  Comunidad: "bg-rose-900/30 text-rose-300",
};

const TypeIcon = ({ type }) => {
  if (type === "Video") return <Video size={12} />;
  if (type === "Audio") return <Mic size={12} />;
  return <Image size={12} />;
};

export default function TestimoniosMultimedia() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = activeCategory === "Todos" ? testimonios : testimonios.filter((t) => t.type === activeCategory);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden pt-20">
        <img src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1600&q=80" alt="Testimonios Multimedia" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(15,13,11,0.88)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-10 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">TESTIMONIOS MULTIMEDIA</span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Historias que Transforman
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Videos, audios y relatos de vidas que el Padre transformó. Tu próxima historia también importa.
            </p>
          </div>
        </div>
      </section>

      {/* Filter */}
      <div className="bg-ndfm-surface border-b border-white/5 py-6 px-6 lg:px-20 sticky top-[72px] z-40">
        <div className="max-w-[1200px] mx-auto flex gap-2 flex-wrap justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-1.5 font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/50 border-white/15 hover:border-white/35"}`}
            >
              {cat === "Video" && <Video size={12} />}
              {cat === "Audio" && <Mic size={12} />}
              {cat === "Foto" && <Image size={12} />}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t, i) => (
            <div
              key={t.id}
              onClick={() => setSelected(t)}
              className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden cursor-pointer group hover:border-[rgba(209,171,92,0.5)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.5)] transition-all duration-400 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <div className="relative h-[200px] overflow-hidden">
                <img src={t.thumbnail} alt={t.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.85)] via-[rgba(15,13,11,0.2)] to-transparent" />
                {t.type !== "Foto" && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-14 h-14 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                      <Play size={22} className="text-ndfm-dark ml-0.5" />
                    </div>
                  </div>
                )}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[rgba(15,13,11,0.7)] backdrop-blur-sm text-white/80 font-sans text-[10px] font-bold px-2.5 py-1 rounded-full">
                  <TypeIcon type={t.type} /> {t.type}
                </div>
                {t.duration && (
                  <span className="absolute bottom-3 right-3 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full">{t.duration}</span>
                )}
              </div>
              <div className="p-5">
                <span className={`inline-block font-sans text-[9px] font-bold px-2.5 py-1 rounded-full mb-2 ${tagColors[t.tag] || "bg-white/10 text-white/50"}`}>{t.tag}</span>
                <h4 className="font-serif font-bold text-white text-[16px] mb-1 leading-tight">{t.title}</h4>
                <div className="flex items-center gap-2 mb-3">
                  <p className="font-sans font-bold text-ndfm-gold text-[12px]">{t.name}</p>
                  <span className="text-white/20">·</span>
                  <p className="font-sans text-[11px] text-white/40">{t.role}</p>
                </div>
                <p className="font-serif italic text-white/55 text-[13px] leading-relaxed line-clamp-2">{t.quote}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Share CTA */}
      <section className="py-14 px-6 bg-ndfm-deeper text-center">
        <div className="max-w-[500px] mx-auto">
          <h2 className="font-serif font-bold text-white text-[24px] mb-3">¿Tu historia también cuenta?</h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
          <p className="font-serif text-white/55 text-[15px] leading-relaxed mb-6">
            Queremos grabar tu testimonio en video, audio o foto. El Padre quiere usarlo para cambiar vidas.
          </p>
          <a
            href="mailto:naciondefem@ndfmucdh.org?subject=Quiero compartir mi testimonio"
            className="inline-block bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
          >
            Compartir Mi Testimonio →
          </a>
        </div>
      </section>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.92)] flex items-center justify-center p-6" onClick={() => setSelected(null)}>
          <div className="max-w-[680px] w-full bg-ndfm-surface rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.25)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-[320px] overflow-hidden">
              <img src={selected.thumbnail} alt={selected.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.9)] to-transparent" />
              {selected.type !== "Foto" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                    <Play size={26} className="text-ndfm-dark ml-0.5" />
                  </div>
                </div>
              )}
              <button onClick={() => setSelected(null)} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <X size={16} className="text-white" />
              </button>
            </div>
            <div className="p-7">
              <span className={`inline-block font-sans text-[9px] font-bold px-2.5 py-1 rounded-full mb-3 ${tagColors[selected.tag] || "bg-white/10 text-white/50"}`}>{selected.tag}</span>
              <h3 className="font-serif font-bold text-white text-[22px] mb-1">{selected.title}</h3>
              <p className="font-sans font-bold text-ndfm-gold text-[13px] mb-4">{selected.name} · {selected.role}</p>
              <div className="w-8 h-0.5 bg-ndfm-gold mb-5" />
              <p className="font-serif italic text-white/70 text-[16px] leading-[1.85]">"{selected.quote}"</p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}