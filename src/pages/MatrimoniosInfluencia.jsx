import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";

export default function MatrimoniosInfluencia() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.7)]" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MATRIMONIOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Matrimonios de Influencia</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Parejas que construyen su hogar sobre la roca y discipulan desde la familia.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[900px] mx-auto">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {["Fundamentos Bíblicos", "Consejería Prematrimonial", "Retiros de Pareja"].map(t => (
            <div key={t} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 text-center">
              <h3 className="font-serif font-bold text-ndfm-gold text-[16px]">{t}</h3>
            </div>
          ))}
        </div>
        <div className="text-center bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-8">
          <h3 className="font-serif font-bold text-white text-[22px] mb-3">Fortalece tu matrimonio</h3>
          <p className="font-serif text-white/60 text-[15px] mb-6">Nos reunimos mensualmente como parejas para crecer juntos en la fe.</p>
          <a href="/onboarding" className="inline-flex bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
            Conectarme →
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}