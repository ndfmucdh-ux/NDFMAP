import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { BookOpen, X } from "lucide-react";

const STATIC_DEVOCIONALES = [
  { id: "d1", title: "Creado para el Diseño del Padre", subtitulo: "Encontrando tu propósito eterno", dia: "Lunes", fecha: "6 ABR", versiculo: "Efesios 2:10", texto: '"Somos hechura de Dios, creados en Cristo Jesús para buenas obras."', reflexion: "El Padre no te hizo por accidente. Cada detalle de tu vida fue pensado antes de la fundación del mundo. Tu propósito no es algo que descubres, sino algo que recibes del Padre.", aplicacion: "Hoy, en oración, pregúntale al Padre: '¿Qué diseñaste para mí hoy?'", categoria: "Identidad", image_url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80", published: true },
  { id: "d2", title: "El Gobierno del Hijo en tu Hogar", subtitulo: "Reino que comienza en casa", dia: "Martes", fecha: "7 ABR", versiculo: "Mateo 6:33", texto: '"Buscad primeramente el reino de Dios y su justicia."', reflexion: "El Reino no es una institución religiosa, es una forma de vida. Cuando el gobierno de Dios entra a tu hogar, todo cambia: las prioridades, las conversaciones, los sueños.", aplicacion: "Esta semana, establece un altar familiar. Cinco minutos de oración juntos antes de dormir.", categoria: "Familia", image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80", published: true },
  { id: "d3", title: "Paternidad que Sana", subtitulo: "Recibiendo el amor del Padre", dia: "Miércoles", fecha: "8 ABR", versiculo: "1 Juan 3:1", texto: '"¡Miren cuánto amor nos ha dado el Padre, que seamos llamados hijos de Dios!"', reflexion: "Muchos conocen a Dios como Creador o Juez, pero pocos lo experimentan como Padre. La sanidad más profunda viene cuando recibes su amor paternal sin mérito ni condición.", aplicacion: "Hoy repite en voz alta: 'Soy hijo amado del Padre. Él está complacido en mí.'", categoria: "Sanidad", image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", published: true },
  { id: "d4", title: "Fe que Mueve Montañas", subtitulo: "Confianza radical en el Padre", dia: "Jueves", fecha: "9 ABR", versiculo: "Marcos 11:24", texto: '"Todo lo que pidan en oración, crean que lo recibirán y se les concederá."', reflexion: "La fe no es positivisimo mental. Es confianza basada en el carácter del Padre. Él es fiel. Él cumple. Su Palabra no regresa vacía.", aplicacion: "Escribe una promesa bíblica que necesites creer hoy. Léela tres veces en voz alta.", categoria: "Fe", image_url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80", published: true },
];

export default function Devocionales() {
  const [devocionales, setDevocionales] = useState(STATIC_DEVOCIONALES);
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    base44.entities.Devocional.filter({ published: true }, "-created_date", 50)
      .then(data => { if (data.length > 0) setDevocionales([...data, ...STATIC_DEVOCIONALES]); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1600&q=80" alt="Devocionales" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">REFLEXIONES DIARIAS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>Devocionales</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Reflexiones diarias para alimentar tu relación con el Padre.</p>
          </div>
        </div>
      </section>

      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {devocionales.map((d, i) => (
            <div
              key={d.id}
              onClick={() => setSelected(d)}
              className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden cursor-pointer group hover:border-[rgba(209,171,92,0.5)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <div className="relative h-[160px] overflow-hidden">
                <img src={d.image_url || "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80"} alt={d.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.8)] to-transparent" />
                <div className="absolute top-3 left-3 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold px-2.5 py-1 rounded-full">{d.fecha || d.dia}</div>
              </div>
              <div className="p-5">
                <span className="block font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{d.categoria}</span>
                <h4 className="font-serif font-bold text-white text-[15px] leading-tight mb-1">{d.title}</h4>
                {d.subtitulo && <p className="font-serif italic text-white/45 text-[12px] mb-2">{d.subtitulo}</p>}
                <p className="font-sans text-[11px] text-ndfm-gold/70">{d.versiculo}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.92)] flex items-center justify-center p-6" onClick={() => setSelected(null)}>
          <div className="max-w-[680px] w-full bg-ndfm-surface rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.25)] shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {selected.image_url && (
              <div className="relative h-[220px] overflow-hidden">
                <img src={selected.image_url} alt={selected.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.9)] to-transparent" />
              </div>
            )}
            <div className="p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full">{selected.categoria} · {selected.fecha || selected.dia}</span>
                <button onClick={() => setSelected(null)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={16} /></button>
              </div>
              <h2 className="font-serif font-bold text-white text-[24px] mb-1 leading-tight">{selected.title}</h2>
              {selected.subtitulo && <p className="font-serif italic text-ndfm-gold text-[16px] mb-4">{selected.subtitulo}</p>}
              {selected.versiculo && (
                <div className="bg-ndfm-gold/10 border-l-4 border-ndfm-gold pl-4 pr-3 py-3 rounded-r-xl mb-5">
                  <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{selected.versiculo}</p>
                  {selected.texto && <p className="font-serif italic text-white/75 text-[14px]">{selected.texto}</p>}
                </div>
              )}
              {selected.reflexion && (
                <div className="mb-5">
                  <div className="flex items-center gap-2 mb-2"><BookOpen size={14} className="text-ndfm-gold" /><span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider">Reflexión</span></div>
                  <p className="font-serif text-white/70 text-[15px] leading-[1.85]">{selected.reflexion}</p>
                </div>
              )}
              {selected.aplicacion && (
                <div className="bg-white/5 rounded-xl p-4">
                  <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Aplicación Práctica</span>
                  <p className="font-serif text-white/65 text-[14px] leading-relaxed">{selected.aplicacion}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}