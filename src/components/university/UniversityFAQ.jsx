import { useState } from "react";
import { Plus } from "lucide-react";

const FAQS = [
  { q: "¿Necesito experiencia ministerial previa?", a: "No. Nuestros programas están diseñados para todos los niveles, desde nuevos creyentes hasta líderes experimentados." },
  { q: "¿Cuánto dura cada módulo?", a: "Cada módulo tiene una duración de 4 a 8 semanas, con sesiones semanales y material on-demand." },
  { q: "¿Hay opción virtual?", a: "Sí. Ofrecemos formato presencial en Grandville, Michigan y formato 100% online a través de nuestra plataforma Moodle." },
  { q: "¿Cuánto cuesta la inscripción?", a: "La mayoría de nuestros programas son gratuitos o con un donativo sugerido. Visita la página de inscripciones para detalles." },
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
      <div className="border-b border-gray-200">
        <button onClick={() => setOpenIdx(isOpen ? null : idx)} className="w-full flex items-center justify-between py-5 text-left group">
          <span className={`text-[15px] font-semibold transition-colors ${isOpen ? "text-[#023E87]" : "text-[#14224A] group-hover:text-[#023E87]"}`}>{faq.q}</span>
          <Plus size={18} className={`text-[#023E87] shrink-0 ml-3 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
        </button>
        <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-[200px] pb-5" : "max-h-0"}`}>
          <p className="text-[14px] text-gray-500 leading-relaxed">{faq.a}</p>
        </div>
      </div>
    );
  };

  return (
    <section className="py-20 lg:py-24 px-4 lg:px-6 bg-gray-50">
      <div className="max-w-[1280px] mx-auto">
        <div className="text-center mb-14">
          <span className="text-[11px] font-bold tracking-[2px] uppercase text-[#023E87] mb-3 block">FAQ</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-extrabold text-[#14224A] leading-tight">Preguntas Frecuentes</h2>
        </div>
        <div className="grid lg:grid-cols-2 gap-x-16 max-w-[960px] mx-auto">
          <div>{col1.map((faq, i) => <FaqItem key={i} faq={faq} idx={i} />)}</div>
          <div>{col2.map((faq, i) => <FaqItem key={i + half} faq={faq} idx={i + half} />)}</div>
        </div>
      </div>
    </section>
  );
}