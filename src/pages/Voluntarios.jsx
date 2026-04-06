import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import { useEffect, useRef, useState } from "react";

const teams = [
  {
    name: "Equipo de Ujieres",
    icon: "🚪",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
    desc: "Guardians del orden y la experiencia de bienvenida. Aseguran que cada asistente encuentre su lugar con dignidad y paz.",
    responsibilities: ["Orden durante el servicio", "Guía de congregación", "Coordinación de ofrendas"],
  },
  {
    name: "Equipo de Seguridad",
    icon: "🛡️",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=700&q=80",
    desc: "Guardianes que protegen a la familia de NDFM con vigilancia, discernimiento y servicio desinteresado.",
    responsibilities: ["Seguridad perimetral", "Protección de familia pastoral", "Respuesta a emergencias"],
  },
  {
    name: "Equipo de Conexiones",
    icon: "🤝",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80",
    desc: "Los conectores del cuerpo. Su misión es asegurar que nadie se quede sin vínculos genuinos en la familia.",
    responsibilities: ["Integración de nuevos miembros", "Grupos pequeños", "Seguimiento pastoral"],
  },
  {
    name: "Primera Impresión",
    icon: "✨",
    image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=700&q=80",
    desc: "La primera cara que los visitantes ven. Crean una atmósfera de calidez que refleja el corazón del Padre.",
    responsibilities: ["Recepción de visitantes", "Información e integración", "Ambiente y decoración"],
  },
  {
    name: "Equipo de Alimentos",
    icon: "🍽️",
    image: "https://images.unsplash.com/photo-1567521464027-f127ff144326?w=700&q=80",
    desc: "El ministerio de la hospitalidad a través de la mesa. Alimentan cuerpos mientras el mensaje alimenta el espíritu.",
    responsibilities: ["Preparación de alimentos", "Café y bebidas", "Eventos especiales"],
  },
  {
    name: "Equipo Tienda del Reino",
    icon: "🛍️",
    image: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=700&q=80",
    desc: "Recursos que equipan a los creyentes. Administran materiales y literatura que multiplica el discipulado.",
    responsibilities: ["Literatura y libros", "Materiales de ministerio", "Gestión de inventario"],
  },
];

export default function Voluntarios() {
  const [activeTeam, setActiveTeam] = useState(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-20">
        <img
          src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1600&q=80"
          alt="Voluntarios"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,13,11,0.92)] to-[rgba(15,13,11,0.78)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              VOLUNTARIADO
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(40px,7vw,68px)", lineHeight: 1.05 }}>
              Sirve con Propósito
            </h1>
            <p className="font-serif italic text-ndfm-gold text-[18px] mb-4">
              "Cada uno según el don que ha recibido, minístrelo a los otros." — 1 Pedro 4:10
            </p>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
            <p className="font-serif text-white/70 text-[17px] leading-[1.8]">
              Detrás de cada servicio hay un ejército de siervos que hacen posible que el Padre sea glorificado. Este es tu llamado.
            </p>
          </div>
        </div>
      </section>

      {/* Teams grid */}
      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center mb-14">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">NUESTROS EQUIPOS</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,42px)" }}>
              Encuentra tu Equipo
            </h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team, i) => (
              <div
                key={i}
                className={`bg-ndfm-surface border rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 hover:scale-[1.02] ${
                  activeTeam === i
                    ? "border-[rgba(209,171,92,0.6)] shadow-[0_0_40px_rgba(209,171,92,0.2)]"
                    : "border-[rgba(209,171,92,0.15)] hover:border-[rgba(209,171,92,0.4)]"
                } ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
                style={{ transitionDelay: `${i * 80}ms` }}
                onClick={() => setActiveTeam(activeTeam === i ? null : i)}
              >
                <div className="relative h-[180px] overflow-hidden">
                  <img
                    src={team.image}
                    alt={team.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.8)] to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <span className="text-2xl">{team.icon}</span>
                    <h3 className="font-serif font-bold text-white text-[17px]">{team.name}</h3>
                  </div>
                </div>
                <div className="p-5">
                  <p className="font-serif text-white/60 text-[14px] leading-relaxed mb-4">{team.desc}</p>
                  <div className={`overflow-hidden transition-all duration-300 ${activeTeam === i ? "max-h-40" : "max-h-0"}`}>
                    <div className="pt-3 border-t border-white/10">
                      <p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Responsabilidades:</p>
                      <ul className="space-y-1">
                        {team.responsibilities.map((r, j) => (
                          <li key={j} className="flex items-center gap-2 font-sans text-[13px] text-white/55">
                            <span className="w-1 h-1 rounded-full bg-ndfm-gold/60 flex-shrink-0" />
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <button className="mt-3 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                    {activeTeam === i ? "Ver menos ↑" : "Ver más →"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Apply section */}
      <section className="py-20 px-6 lg:px-20 bg-ndfm-dark text-center">
        <div className="max-w-[600px] mx-auto">
          <h2 className="font-serif font-bold text-white text-[28px] mb-4">¿Listo para Servir?</h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
          <p className="font-serif text-white/60 text-[16px] leading-relaxed mb-8">
            El servicio es una de las expresiones más poderosas de la fe viva. Si sientes el llamado, da el siguiente paso.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200">
              Quiero Ser Voluntario →
            </button>
            <a
              href="mailto:naciondefem@ndfmucdh.org"
              className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.55)] font-sans font-bold text-[14px] px-7 py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all duration-200"
            >
              Contactar →
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}