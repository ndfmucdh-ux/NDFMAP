import { useState } from "react";
import { BookOpen, ExternalLink, ChevronDown } from "lucide-react";

const BOOKS = [
  {
    title: "Paternidad Espiritual",
    subtitle: "La revelación bíblica de la relación padre-hijo",
    cover: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/87472ad6c_Image.jpg",
    author: "Apóstol Rafael Mojica",
    url: "https://www.amazon.com/Paternidad-espiritual-revelación-relación-padre-hijo/dp/1955682674",
    shortDesc: "«La pandemia más grande que ha azotado la tierra se llama orfandad». Descubra el diseño del Padre, la generación Timoteo, y cómo la paternidad transforma de inútil a útil.",
    fullDesc: "El Padre creó todo con una intención y siguiendo un diseño. La vida plena del ser humano está conectada a ese diseño. Al primer Adán se le otorgó dominio, capacidades y habilidades extraordinarias para gobernar la tierra. El secreto estaba en su diseño y su esencia de hijo. En esta obra, el Apóstol Rafael Mojica le enseñará: el diseño del Padre, cómo aprender a escuchar la voz del Padre, la necesidad de la generación Timoteo, y cómo la paternidad transforma de inútil a útil.",
  },
  {
    title: "Restaurando la Genética de la Honra",
    subtitle: "15 Principios del Reino para Erradicar el Espíritu de Deshonra",
    cover: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/90e63952f_Image1.jpg",
    author: "Apóstol Rafael Mojica",
    url: "https://www.amazon.com/Restaurando-Genética-Honra-Principios-Erradicar/dp/B0FKNGTXNY",
    shortDesc: "En una era donde la deshonra se celebra, este libro se levanta como una voz profética que revela su origen espiritual y restaura la cultura de honor del Reino.",
    fullDesc: "No se trata solo de actos, sino de un sistema que ha distorsionado identidad y propósito desde la rebelión en el cielo hasta la caída del hombre. El libro traza un recorrido bíblico que muestra cómo la deshonra comienza al oír la voz equivocada y termina en pérdida de gobierno e identidad. Es una guía de principios y protocolos de honor del Reino — una invitación a derribar estructuras de orfandad, abrazar la mentalidad de hijos y vivir una vida que reproduzca honra en cada palabra y decisión.",
  },
];

export default function BookShowcase({ accent = "purple", compact = false }) {
  const isPurple = accent === "purple";
  const accentText = isPurple ? "text-purple-400" : "text-ndfm-gold";
  const accentBg = isPurple ? "bg-purple-500/12" : "bg-ndfm-gold/12";
  const accentBorder = isPurple ? "border-purple-500/20" : "border-ndfm-gold/20";
  const accentBtnBg = isPurple ? "bg-purple-500 hover:bg-purple-400 shadow-purple-500/25" : "bg-ndfm-gold hover:bg-ndfm-gold-light shadow-ndfm-gold/25";
  const accentBtnText = isPurple ? "text-white" : "text-ndfm-dark";

  return (
    <section className={`${compact ? "py-12" : "py-20"} px-4 md:px-6`}>
      <div className="max-w-[1100px] mx-auto">
        {/* Header */}
        {!compact && (
          <div className="text-center mb-14">
            <span className={`inline-block font-sans text-[10px] font-black tracking-[4px] ${accentText} uppercase mb-3`}>PUBLICACIONES APOSTÓLICAS</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Libros del Ap. Rafael Mojica</h2>
            <div className={`w-16 h-1 ${isPurple ? "bg-purple-400" : "bg-ndfm-gold"} mx-auto mt-4 rounded-full`} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
          {BOOKS.map((book) => (
            <BookCard key={book.title} book={book} accentText={accentText} accentBg={accentBg} accentBorder={accentBorder} accentBtnBg={accentBtnBg} accentBtnText={accentBtnText} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BookCard({ book, accentText, accentBg, accentBorder, accentBtnBg, accentBtnText }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`group relative bg-ndfm-surface border ${accentBorder} rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-2xl`}>
      {/* Book cover */}
      <div className="relative flex items-center justify-center py-10 px-6 bg-gradient-to-b from-black/30 to-transparent">
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-br from-white/5 to-transparent rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <img
            src={book.cover}
            alt={book.title}
            loading="lazy"
            decoding="async"
            className="relative w-[180px] sm:w-[200px] rounded-xl shadow-2xl shadow-black/60 group-hover:scale-[1.03] transition-transform duration-500"
            style={{ aspectRatio: "2/3", objectFit: "cover", backgroundColor: "#171411" }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pb-7">
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-8 h-8 rounded-lg ${accentBg} flex items-center justify-center`}>
            <BookOpen size={14} className={accentText} />
          </div>
          <span className={`font-sans text-[9px] font-black tracking-[2px] ${accentText} uppercase`}>{book.author}</span>
        </div>

        <h3 className="font-serif font-black text-white text-[18px] md:text-[20px] leading-tight mb-1 group-hover:text-ndfm-gold-light transition-colors">
          {book.title}
        </h3>
        <p className="font-sans text-white/35 text-[11px] mb-3 italic">{book.subtitle}</p>

        <p className="font-sans text-white/55 text-[13px] leading-relaxed">
          {expanded ? book.fullDesc : book.shortDesc}
        </p>

        <button
          onClick={() => setExpanded(!expanded)}
          className={`flex items-center gap-1 ${accentText} font-sans text-[11px] font-bold mt-2 mb-4`}
        >
          {expanded ? "Ver menos" : "Leer más"}
          <ChevronDown size={12} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>

        <a
          href={book.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 ${accentBtnBg} ${accentBtnText} font-sans font-bold text-[12px] px-6 py-3 rounded-xl shadow-lg transition-all active:scale-95`}
        >
          <ExternalLink size={14} /> Comprar en Amazon
        </a>
      </div>
    </div>
  );
}