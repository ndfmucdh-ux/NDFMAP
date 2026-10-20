import { useState } from "react";
import { Plus } from "lucide-react";

const FAQS = [
  { q: "¿Necesito experiencia ministerial previa?", a: "No. Nuestros programas están diseñados para todos los niveles, desde nuevos creyentes hasta líderes experimentados." },
  { q: "¿Cuánto dura cada módulo?", a: "Cada módulo tiene una duración de 4 a 8 semanas, con sesiones semanales y material on-demand." },
  { q: "¿Hay opción virtual?", a: "Sí. Ofrecemos formato presencial en Grand Rapids, Michigan y formato 100% online a través de nuestra plataforma Moodle." },
  { q: "¿Cuánto cuesta la inscripción?", a: "La mayoría de nuestros programas son gratuitos o con un donativo sugerido. Visita la página de inscripciones para detalles específicos." },
  { q: "¿Recibiré un certificado?", a: "Sí, al completar cada módulo recibirás un certificado digital de Universidad: Dimensiones." },
  { q: "¿Puedo tomarlos a mi ritmo?", a: "Los módulos on-demand están disponibles 24/7. Las sesiones en vivo tienen horarios fijos pero quedan grabadas." },
];

export default function UniversityFAQ() {
  const [openIdx, setOpenIdx] = useState(null);
  const half = Math.ceil(FAQS.length / 2);
  const col1 = FAQS.slice(0, half);
  const col2 = FAQS.slice(half);

  const FaqItem = ({ faq, idx }) => {
    const isOpen = openIdx === idx;
    return (
      <div className="border-b border-white/15">
        <button onClick={() => setOpenIdx(isOpen ? null : idx)} className="w-full flex items-center justify-between py-5 text-left group">
          <span className={`font-sans font-semibold text-[15px] transition-colors ${isOpen ? "text-[#764DF0]" : "text-white group-hover:text-[#764DF0]"}`}>{faq.q}</span>
          <Plus size={18} className={`text-[#764DF0] shrink-0 ml-3 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
        </button>
        <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-[200px] pb-5" : "max-h-0"}`}>
          <p className="font-sans text-white/65 text-[15px] leading-relaxed">{faq.a}</p>
        </div>
      </div>
    );
  };

  return (
    <section className="py-20 lg:py-28 px-4 lg:px-20 bg-[#101435]">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-14">
          <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">FAQ</span>
          <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight">Preguntas Frecuentes</h2>
        </div>
        <div className="grid lg:grid-cols-2 gap-x-16">
          <div>{col1.map((faq, i) => <FaqItem key={i} faq={faq} idx={i} />)}</div>
          <div>{col2.map((faq, i) => <FaqItem key={i + half} faq={faq} idx={i + half} />)}</div>
        </div>
      </div>
    </section>
  );
}