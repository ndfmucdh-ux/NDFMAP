import { useState } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";

const devocionales = [
  {
    id: 1,
    title: "El Padre que Corre Hacia Ti",
    subtitulo: "La parábola del hijo pródigo",
    dia: "Lunes",
    fecha: "7 ABR",
    versiculo: "Lucas 15:20",
    texto: '"Y levantándose, fue a su padre. Y cuando aún estaba lejos, lo vio su padre, y fue movido a misericordia, y corrió, y se echó sobre su cuello, y le besó." — Lucas 15:20',
    reflexion: "El Padre no esperó a que su hijo llegara a la puerta. Corrió hacia él. Esa es la imagen más poderosa del amor del Padre: Él no te espera inmóvil — te sale al encuentro. Hoy, dondequiera que estés, el Padre ya está corriendo hacia ti con los brazos abiertos.",
    aplicacion: "Toma un momento hoy para recibir el abrazo del Padre. No necesitas tener todo resuelto. Solo vuelve a Él.",
    categoria: "Gracia",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
  },
  {
    id: 2,
    title: "Identidad que No Cambia",
    subtitulo: "Quién eres en Cristo",
    dia: "Martes",
    fecha: "8 ABR",
    versiculo: "2 Corintios 5:17",
    texto: '"De modo que si alguno está en Cristo, nueva criatura es; las cosas viejas pasaron; he aquí todas son hechas nuevas." — 2 Corintios 5:17',
    reflexion: "Tu pasado no define tu identidad. En Cristo, eres completamente nuevo/a. Las etiquetas que otros te han puesto, los errores que has cometido, las vergüenzas que cargas — todo fue clavado en la cruz. Hoy eres una obra nueva del Padre.",
    aplicacion: "Escribe tres verdades que el Padre dice sobre ti. Léelas en voz alta cada mañana esta semana.",
    categoria: "Identidad",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80",
  },
  {
    id: 3,
    title: "La Paz que Sobrepasa Todo",
    subtitulo: "Confianza en medio de la tormenta",
    dia: "Miércoles",
    fecha: "9 ABR",
    versiculo: "Filipenses 4:7",
    texto: '"Y la paz del Padre, que sobrepasa todo entendimiento, guardará vuestros corazones y vuestros pensamientos en Cristo Jesús." — Filipenses 4:7',
    reflexion: "La paz que el Padre ofrece no depende de las circunstancias. Es una paz que no tiene lógica humana — una paz que llega cuando todo a tu alrededor dice que debes estar ansioso. Esta paz es un regalo que viene de confiar en el carácter del Padre.",
    aplicacion: "Hoy, cuando sientas ansiedad, detente y di en voz alta: 'El Padre tiene el control.' Hazlo tres veces y respira profundo.",
    categoria: "Fe",
    image: "https://images.unsplash.com/photo-1501386761578-eaa54b9bbca8?w=700&q=80",
  },
  {
    id: 4,
    title: "Propósito en el Desierto",
    subtitulo: "Cuando la vida no tiene sentido",
    dia: "Jueves",
    fecha: "10 ABR",
    versiculo: "Romanos 8:28",
    texto: '"Y sabemos que a los que aman al Señor, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados." — Romanos 8:28',
    reflexion: "Los momentos difíciles no son accidentales. El Padre usa cada temporada — incluso las más oscuras — para formarte, prepararte y posicionarte para lo que viene. El desierto no es tu destino; es tu preparación.",
    aplicacion: "Piensa en una situación difícil actual. Pregúntale al Padre: ¿Qué me estás enseñando aquí? Escucha y anota.",
    categoria: "Propósito",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80",
  },
  {
    id: 5,
    title: "Oración que Mueve el Cielo",
    subtitulo: "El poder de la intercesión",
    dia: "Viernes",
    fecha: "11 ABR",
    versiculo: "Santiago 5:16",
    texto: '"La oración eficaz del justo puede mucho." — Santiago 5:16',
    reflexion: "La oración no es un monólogo. Es una conversación con el Padre que realmente escucha, que realmente responde y que realmente actúa. Cada oración tuya tiene peso en el reino. No te rindas en la oración.",
    aplicacion: "Dedica 10 minutos hoy solo para escuchar. Sin pedir nada. Solo quédate en silencio con el Padre.",
    categoria: "Oración",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80",
  },
  {
    id: 6,
    title: "El Espíritu que Guía",
    subtitulo: "Cómo escuchar la voz del Padre",
    dia: "Sábado",
    fecha: "12 ABR",
    versiculo: "Juan 16:13",
    texto: '"Pero cuando venga el Espíritu de verdad, él os guiará a toda la verdad." — Juan 16:13',
    reflexion: "No estás solo/a en este camino. El Espíritu Santo es tu guía, tu consolador, tu maestro. Aprende a reconocer Su voz en medio del ruido. Él habla a través de la Palabra, de la paz interna, de los hermanos y hermanas en la fe.",
    aplicacion: "Antes de tomar una decisión esta semana, pausa y pregunta: ¿Hay paz en esto? El Espíritu te dará dirección.",
    categoria: "Espíritu Santo",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  },
];

const categorias = ["Todos", "Gracia", "Identidad", "Fe", "Propósito", "Oración", "Espíritu Santo"];

export default function Devocionales() {
  const [activeCategoria, setActiveCategoria] = useState("Todos");
  const [selected, setSelected] = useState(null);

  const filtered = activeCategoria === "Todos" ? devocionales : devocionales.filter(d => d.categoria === activeCategoria);

  if (selected) {
    const d = devocionales.find(x => x.id === selected);
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="pt-[72px]">
          <div className="relative h-[320px] overflow-hidden">
            <img src={d.image} alt={d.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-[rgba(23,20,17,0.6)] to-transparent" />
            <div className="absolute bottom-8 left-6 lg:left-20">
              <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-wider px-3 py-1 rounded-full mb-3">{d.categoria}</span>
              <h1 className="font-serif font-bold text-white text-[32px] lg:text-[42px] leading-tight">{d.title}</h1>
              <p className="font-serif italic text-white/60 text-[16px]">{d.subtitulo}</p>
            </div>
          </div>

          <div className="max-w-[760px] mx-auto px-6 lg:px-0 py-12">
            <button
              onClick={() => setSelected(null)}
              className="font-sans text-[13px] text-ndfm-gold hover:text-ndfm-gold-light mb-8 flex items-center gap-1"
            >
              ← Volver a Devocionales
            </button>

            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-7 mb-8">
              <p className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-3">VERSÍCULO DEL DÍA · {d.versiculo}</p>
              <blockquote className="font-serif italic text-white/85 text-[18px] leading-[1.8]">{d.texto}</blockquote>
            </div>

            <div className="mb-8">
              <h3 className="font-sans text-[11px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-4">REFLEXIÓN</h3>
              <p className="font-serif text-white/70 text-[17px] leading-[1.9]">{d.reflexion}</p>
            </div>

            <div className="bg-[rgba(209,171,92,0.08)] border border-[rgba(209,171,92,0.25)] rounded-2xl p-6 mb-10">
              <h3 className="font-sans text-[11px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-3">APLICACIÓN PRÁCTICA</h3>
              <p className="font-serif text-white/75 text-[16px] leading-[1.8]">{d.aplicacion}</p>
            </div>

            <div className="flex gap-4 flex-wrap">
              <a
                href="/peticiones"
                className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-7 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all duration-200"
              >
                Enviar una Petición de Oración →
              </a>
              <button
                onClick={() => setSelected(null)}
                className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.55)] font-sans font-bold text-[14px] px-7 py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all duration-200"
              >
                Ver Más Devocionales
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <div className="relative pt-[72px]">
        <div className="relative bg-[#1A1714] py-20 px-6 lg:px-20 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <img src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1600&q=80" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10 max-w-[1200px] mx-auto">
            <BackButton />
            <div className="text-center mt-8 max-w-[700px] mx-auto">
              <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">DEVOCIONALES DIARIOS</span>
              <h1 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(32px,5vw,56px)" }}>
                Alimenta Tu Fe Cada Día
              </h1>
              <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
              <p className="font-serif text-white/65 text-[17px] leading-[1.85]">
                Reflexiones breves, versículos poderosos y aplicaciones prácticas para tu caminar diario con el Padre.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-ndfm-dark py-8 px-6 lg:px-20 border-b border-white/5">
        <div className="max-w-[1200px] mx-auto flex gap-2 flex-wrap justify-center">
          {categorias.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategoria(cat)}
              className={`font-sans text-[12px] font-semibold px-5 py-2.5 rounded-full border transition-all duration-200 ${
                cat === activeCategoria
                  ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                  : "bg-transparent text-white/55 border-white/20 hover:border-white/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d) => (
            <div
              key={d.id}
              onClick={() => setSelected(d.id)}
              className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer"
            >
              <div className="relative h-[180px] overflow-hidden">
                <img src={d.image} alt={d.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.75)] to-transparent" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full">{d.categoria}</span>
                </div>
                <div className="absolute bottom-3 right-3">
                  <span className="font-sans text-[10px] font-bold text-white/50">{d.dia} · {d.fecha}</span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-serif font-bold text-white text-[18px] mb-1">{d.title}</h3>
                <p className="font-serif italic text-white/45 text-[13px] mb-3">{d.subtitulo}</p>
                <p className="font-sans text-[11px] font-semibold text-ndfm-gold tracking-wide mb-3">{d.versiculo}</p>
                <p className="font-serif text-white/55 text-[13px] leading-relaxed line-clamp-3">{d.reflexion}</p>
                <div className="mt-4 pt-4 border-t border-white/5">
                  <span className="font-sans text-[12px] font-semibold text-ndfm-gold group-hover:text-ndfm-gold-light transition-colors">
                    Leer Devocional →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}