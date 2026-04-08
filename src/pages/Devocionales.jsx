import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BookOpen } from "lucide-react";

export default function Devocionales() {
  const [devocionales, setDevocionales] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    base44.entities.Devocional.filter({ published: true }, "-created_date", 30).then(data => {
      setDevocionales(data);
      if (data.length > 0) setSelected(data[0]);
    }).catch(() => {});
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">DEVOCIONAL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Devocionales</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Reflexiones diarias para acercarte al corazón del Padre.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1100px] mx-auto">
        {devocionales.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">Los devocionales estarán disponibles pronto.</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-3">
              {devocionales.map(d => (
                <button key={d.id} onClick={() => setSelected(d)} className={`w-full text-left p-4 rounded-xl border transition-all ${selected?.id === d.id ? "bg-ndfm-surface border-ndfm-gold" : "border-white/10 hover:border-white/25"}`}>
                  <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{d.fecha || d.dia}</span>
                  <span className="font-serif font-bold text-white text-[14px]">{d.title}</span>
                </button>
              ))}
            </div>
            {selected && (
              <div className="lg:col-span-2 bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-8">
                <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">{selected.fecha || selected.dia}</span>
                <h2 className="font-serif font-black text-white text-[28px] mb-1">{selected.title}</h2>
                {selected.subtitulo && <h3 className="font-serif text-white/60 text-[17px] mb-4">{selected.subtitulo}</h3>}
                {selected.versiculo && <p className="font-sans text-[13px] font-bold text-ndfm-gold mb-1">{selected.versiculo}</p>}
                {selected.texto && <blockquote className="font-serif italic text-white/70 text-[15px] border-l-2 border-ndfm-gold pl-4 mb-6">{selected.texto}</blockquote>}
                {selected.reflexion && <p className="font-serif text-white/80 text-[15px] leading-relaxed mb-4">{selected.reflexion}</p>}
                {selected.aplicacion && (
                  <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-xl p-4 mt-4">
                    <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">APLICACIÓN</span>
                    <p className="font-serif text-white/80 text-[14px] leading-relaxed">{selected.aplicacion}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}