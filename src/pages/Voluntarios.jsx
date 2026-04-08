import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";

const AREAS = [
  { title: "Adoración", desc: "Músicos, cantantes y técnicos de sonido." },
  { title: "Ujieres y Hospitalidad", desc: "El primer rostro que da la bienvenida." },
  { title: "SuperKids", desc: "Maestros y auxiliares del ministerio infantil." },
  { title: "Transmisión y Medios", desc: "Cámara, streaming y redes sociales." },
  { title: "Casas de Vida", desc: "Líderes de grupos pequeños." },
  { title: "Oración e Intercesión", desc: "Equipo de cobertura espiritual." },
];

export default function Voluntarios() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.7)]" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">SERVICIO</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Voluntarios</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Servir es una expresión de quiénes somos como hijos del Padre.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[1100px] mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {AREAS.map(a => (
            <div key={a.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6">
              <h3 className="font-serif font-bold text-ndfm-gold text-[17px] mb-2">{a.title}</h3>
              <p className="font-serif text-white/60 text-[13px] leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-8">
          <h3 className="font-serif font-bold text-white text-[22px] mb-3">¿Quieres servir?</h3>
          <p className="font-serif text-white/60 text-[15px] mb-6">Cuéntanos tu área de interés y el equipo de voluntarios se pondrá en contacto contigo.</p>
          <a href="/onboarding" className="inline-flex bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
            Quiero Servir →
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}