import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";

export default function SuperKids() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.7)]" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MINISTERIO INFANTIL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>SuperKids</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Formando la fe de los más pequeños con amor, creatividad y la Palabra de Dios.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[900px] mx-auto">
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {[
            { title: "Enseñanza Bíblica", desc: "Lecciones adaptadas a cada etapa de desarrollo de los niños." },
            { title: "Adoración Creativa", desc: "Música, arte y movimiento como formas de acercarse a Dios." },
            { title: "Comunidad Segura", desc: "Un ambiente seguro, lleno de amor y cuidado pastoral." },
            { title: "Padres Equipados", desc: "Recursos para que el discipulado continúe en el hogar." },
          ].map(item => (
            <div key={item.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6">
              <h3 className="font-serif font-bold text-ndfm-gold text-[17px] mb-2">{item.title}</h3>
              <p className="font-serif text-white/60 text-[14px] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-8">
          <h3 className="font-serif font-bold text-white text-[22px] mb-3">¿Tu hijo quiere unirse?</h3>
          <p className="font-serif text-white/60 text-[15px] mb-6">Los domingos durante el servicio, contamos con SuperKids para niños de 2 a 12 años.</p>
          <a href="/onboarding" className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
            Conectarme →
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}