import { useState, useEffect, useRef } from "react";

const tiles = [
  {
    label: "Mensajes",
    sub: "Sermones & Series",
    href: "/mensajes-hub",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80",
    color: "from-[rgba(209,171,92,0.3)]",
  },
  {
    label: "Ministerios",
    sub: "Encuentra tu lugar",
    href: "/ministerios-hub",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
    color: "from-[rgba(209,171,92,0.25)]",
  },
  {
    label: "Comunidad",
    sub: "Casas de Vida & Grupos",
    href: "/casas-de-vida",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80",
    color: "from-[rgba(209,171,92,0.28)]",
  },
  {
    label: "Calendario",
    sub: "Próximos eventos",
    href: "/calendario",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&q=80",
    color: "from-[rgba(209,171,92,0.28)]",
  },
  {
    label: "Sistema de Oración",
    sub: "Intercesión & Peticiones",
    href: "/oracion",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
    color: "from-[rgba(209,171,92,0.22)]",
  },
  {
    label: "Muro de Oración",
    sub: "Muro interactivo",
    href: "/muro-oracion",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
    color: "from-[rgba(209,171,92,0.22)]",
  },
  {
    label: "Devocionales",
    sub: "Reflexiones diarias",
    href: "/devocionales",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80",
    color: "from-[rgba(209,171,92,0.3)]",
  },
  {
    label: "Notas",
    sub: "Mis apuntes de fe",
    href: "/notas",
    image: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=700&q=80",
    color: "from-[rgba(209,171,92,0.25)]",
  },
  {
    label: "Mi Perfil",
    sub: "Cuenta y configuración",
    href: "/perfil",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=700&q=80",
    color: "from-[rgba(209,171,92,0.25)]",
  },
  {
    label: "Dar",
    sub: "Generosidad en acción",
    href: "#generosidad",
    image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=700&q=80",
    color: "from-[rgba(209,171,92,0.3)]",
  },
  {
    label: "Casas de Vida",
    sub: "Grupos en casa",
    href: "/casas-de-vida",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80",
    color: "from-[rgba(209,171,92,0.25)]",
  },
  {
    label: "Transmisión",
    sub: "En vivo & Archivo",
    href: "/transmision",
    image: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=700&q=80",
    color: "from-[rgba(209,171,92,0.22)]",
  },
];

export default function QuickAccessSection() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const navigate = (href) => {
    if (href.startsWith("#")) {
      const el = document.querySelector(href);
      if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
    } else {
      window.location.href = href;
    }
  };

  return (
    <section ref={ref} className="bg-ndfm-deeper py-20 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className={`text-center mb-14 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ACCESO RÁPIDO</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(26px,4vw,40px)" }}>
            Explora NDFM
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {tiles.map((tile, i) => (
            <button
              key={i}
              onClick={() => navigate(tile.href)}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className={`relative rounded-2xl overflow-hidden h-[180px] md:h-[220px] text-left transition-all duration-500 group ${
                visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              } ${hovered === i ? "scale-[1.03] shadow-[0_20px_60px_rgba(0,0,0,0.5)]" : "scale-100"}`}
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              {/* Background image */}
              <img
                src={tile.image}
                alt={tile.label}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${hovered === i ? "scale-[1.08]" : "scale-100"}`}
              />

              {/* Gradient overlay */}
              <div className={`absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.92)] via-[rgba(15,13,11,0.5)] to-transparent transition-opacity duration-300`} />

              {/* Gold glow on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${tile.color} to-transparent transition-opacity duration-300 ${hovered === i ? "opacity-100" : "opacity-0"}`} />

              {/* Border glow */}
              <div className={`absolute inset-0 rounded-2xl border transition-all duration-300 ${hovered === i ? "border-[rgba(209,171,92,0.6)] shadow-[inset_0_0_30px_rgba(209,171,92,0.1)]" : "border-[rgba(209,171,92,0.15)]"}`} />

              {/* Content */}
              <div className="absolute inset-0 p-5 flex flex-col justify-between">
                <span className={`text-2xl transition-transform duration-300 ${hovered === i ? "scale-125" : "scale-100"}`}>
                  {tile.icon}
                </span>
                <div>
                  <h3 className="font-serif font-bold text-white text-[20px] leading-tight mb-1">{tile.label}</h3>
                  <p className="font-sans text-[11px] text-white/55">{tile.sub}</p>
                  <div className={`h-0.5 bg-ndfm-gold mt-2 transition-all duration-400 ${hovered === i ? "w-10" : "w-0"}`} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}