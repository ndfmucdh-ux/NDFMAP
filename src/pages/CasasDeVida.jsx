import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Home, MapPin } from "lucide-react";

const CASAS = [
  { nombre: "Casa de Vida Norte", lider: "Familia García", dia: "Miércoles", hora: "7:00 PM", zona: "North Michigan", miembros: 12 },
  { nombre: "Casa de Vida Sur", lider: "Familia Rodríguez", dia: "Jueves", hora: "7:00 PM", zona: "South Michigan", miembros: 8 },
  { nombre: "Casa de Vida Este", lider: "Familia Martínez", dia: "Viernes", hora: "7:30 PM", zona: "East Michigan", miembros: 10 },
  { nombre: "Casa de Vida Oeste", lider: "Familia López", dia: "Sábado", hora: "6:00 PM", zona: "West Michigan", miembros: 9 },
];

export default function CasasDeVida() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.75)]" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">GRUPOS PEQUEÑOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Casas de Vida</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Grupos pequeños donde la comunidad real y el discipulado suceden en el hogar.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto">
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {CASAS.map(c => (
            <div key={c.nombre} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-ndfm-gold/10 flex items-center justify-center flex-shrink-0">
                  <Home size={18} className="text-ndfm-gold" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-[17px] mb-1">{c.nombre}</h3>
                  <p className="font-sans text-ndfm-gold text-[12px] font-semibold mb-2">{c.lider}</p>
                  <div className="flex items-center gap-2 text-white/50 font-sans text-[12px] mb-1">
                    <MapPin size={11} />{c.zona}
                  </div>
                  <p className="font-sans text-white/50 text-[12px]">{c.dia} a las {c.hora} · {c.miembros} miembros</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-8">
          <h3 className="font-serif font-bold text-white text-[22px] mb-3">¿Quieres unirte a una casa?</h3>
          <p className="font-serif text-white/60 text-[15px] mb-6">Conecta con la Casa de Vida más cercana a tu área.</p>
          <a href="/onboarding" className="inline-flex bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
            Conectarme →
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}