import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const categories = ["Todos", "Identidad", "Fe", "Familia", "Reino", "Paternidad"];

const posts = [
  {
    id: 1,
    title: "Tu Identidad No Viene del Mundo",
    excerpt: "Antes de que el mundo te pusiera una etiqueta, el Padre ya tenía un nombre para ti. Descubre quién eres realmente en el Reino.",
    speaker: "Pastor Líder",
    series: "Identidad en el Reino",
    date: "30 Mar 2026",
    duration: "48 min",
    category: "Identidad",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80",
    featured: true,
  },
  {
    id: 2,
    title: "El Diseño Original del Padre",
    excerpt: "Desde Génesis, el Padre diseñó al hombre para gobernar, no para sobrevivir. Es tiempo de regresar al diseño original.",
    speaker: "Pastor Líder",
    series: "Diseño y Gobierno",
    date: "23 Mar 2026",
    duration: "52 min",
    category: "Reino",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80",
    featured: false,
  },
  {
    id: 3,
    title: "Fe que Mueve el Cielo",
    excerpt: "La fe bíblica no es esperanza pasiva — es convicción activa que dobla las rodillas del cielo y transforma la tierra.",
    speaker: "Ministro Invitado",
    series: "Fe Viva",
    date: "16 Mar 2026",
    duration: "39 min",
    category: "Fe",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
    featured: false,
  },
  {
    id: 4,
    title: "Paternidad Espiritual: El Corazón del Padre",
    excerpt: "El Padre no solo nos salvó, nos adoptó. Entender Su corazón paternal cambia todo sobre nuestra identidad y misión.",
    speaker: "Pastor Líder",
    series: "Paternidad",
    date: "9 Mar 2026",
    duration: "55 min",
    category: "Paternidad",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80",
    featured: false,
  },
  {
    id: 5,
    title: "El Matrimonio como Reflejo del Reino",
    excerpt: "El matrimonio bíblico no es solo una institución social — es una imagen del gobierno del Padre sobre Su pueblo.",
    speaker: "Pastor Líder",
    series: "Familia del Reino",
    date: "2 Mar 2026",
    duration: "44 min",
    category: "Familia",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    featured: false,
  },
];

export default function BlogPredicaciones() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const filtered = activeCategory === "Todos" ? posts : posts.filter((p) => p.category === activeCategory);
  const [featured, ...rest] = filtered;

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative py-32 pt-36 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" alt="Blog" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.88)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              BLOG DE PREDICACIONES
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              La Palabra que Transforma
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Mensajes bíblicos profundos, prácticos y transformadores para tu jornada de fe.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-ndfm-deeper py-8 px-6 lg:px-20 border-b border-white/5 sticky top-[72px] z-40">
        <div className="max-w-[1200px] mx-auto flex gap-2 flex-wrap justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all duration-200 ${
                cat === activeCategory
                  ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                  : "bg-transparent text-white/55 border-white/20 hover:border-ndfm-gold/40 hover:text-white/80"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Content */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          {/* Featured */}
          {featured && (
            <div className={`grid lg:grid-cols-[1.6fr_1fr] gap-6 mb-12 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
              <div className="relative rounded-2xl overflow-hidden group cursor-pointer h-[360px]">
                <img src={featured.image} alt={featured.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.95)] via-[rgba(15,13,11,0.4)] to-transparent" />
                <div className="absolute inset-0 p-7 flex flex-col justify-end">
                  <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full mb-3 w-fit">
                    {featured.category}
                  </span>
                  <h2 className="font-serif font-bold text-white text-[24px] mb-2">{featured.title}</h2>
                  <p className="font-serif text-white/65 text-[14px] leading-relaxed mb-4">{featured.excerpt}</p>
                  <div className="flex items-center gap-3 text-white/40 font-sans text-[12px]">
                    <span>{featured.speaker}</span>
                    <span>·</span>
                    <span>{featured.date}</span>
                    <span>·</span>
                    <span>▶ {featured.duration}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                {rest.slice(0, 2).map((post) => (
                  <div key={post.id} className="flex gap-4 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group cursor-pointer hover:border-[rgba(209,171,92,0.4)] transition-all duration-200">
                    <div className="w-[110px] flex-shrink-0 overflow-hidden">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-300" />
                    </div>
                    <div className="p-4 flex flex-col justify-center">
                      <span className="font-sans text-[9px] font-bold text-ndfm-gold tracking-wider uppercase mb-1">{post.category}</span>
                      <h4 className="font-serif font-semibold text-white text-[15px] mb-1 leading-tight">{post.title}</h4>
                      <p className="font-sans text-[11px] text-white/40">{post.speaker} · {post.duration}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rest */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(filtered.length > 3 ? filtered.slice(3) : rest.slice(2)).map((post, i) => (
              <div
                key={post.id}
                className={`bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group cursor-pointer hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="relative h-[160px] overflow-hidden">
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-400" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.7)] to-transparent" />
                  <span className="absolute top-3 left-3 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-2.5 py-1 rounded-full">
                    {post.category}
                  </span>
                </div>
                <div className="p-5">
                  <p className="font-sans text-[10px] font-bold text-ndfm-gold/70 uppercase tracking-wider mb-2">{post.series}</p>
                  <h4 className="font-serif font-bold text-white text-[16px] mb-2 leading-tight">{post.title}</h4>
                  <p className="font-serif text-white/55 text-[13px] leading-relaxed mb-4 line-clamp-2">{post.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[11px] text-white/35">{post.date}</span>
                    <span className="font-sans text-[11px] text-ndfm-gold font-semibold">▶ {post.duration}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}