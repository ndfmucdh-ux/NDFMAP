import { useEffect, useRef } from "react";

const cards = [
  { icon: "✝", title: "Fuiste Perdonado/a", text: "El Padre borró tu pasado. No hay condenación para los que están en Cristo Jesús." },
  { icon: "👨‍👩‍👧", title: "Fuiste Hecho Hijo/a", text: "Perteneces a Su familia. El Padre te adoptó como su propio hijo/a. (Juan 1:12)" },
  { icon: "∞", title: "Recibiste Vida Eterna", text: "Tu futuro está seguro con Él. Nada ni nadie puede arrebatarte de Sus manos." },
  { icon: "🔥", title: "El Espíritu Santo te Guía", text: "Él te ayuda a entender la Biblia y orar. No estás solo/a en este camino." },
  { icon: "✨", title: "Tu Identidad Cambió", text: "Su amor y gracia te cubren cada día. Eres nueva criatura en Cristo." },
];

export default function IdentitySection() {
  const cardsRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll(".identity-card").forEach((card, i) => {
              setTimeout(() => card.classList.add("visible"), i * 80);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    if (cardsRef.current) observer.observe(cardsRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="bg-ndfm-dark py-20 px-6 lg:px-20">
      <div className="max-w-[1100px] mx-auto grid lg:grid-cols-2 gap-14 items-center">
        {/* Left: text */}
        <div>
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">¿RECIÉN LLEGASTE A LA FE?</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            El Significado de Tu<br />Nueva Vida
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mb-6" />
          <p className="font-serif text-white/65 leading-[1.85] text-[16px] mb-8">
            Recibir a Cristo es solo el comienzo de una vida abundante. Descubre lo que Dios dice sobre ti y lo que significa tu nueva identidad en Él.
          </p>
          <button
            onClick={() => {
              const el = document.querySelector("#pasos");
              if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
            }}
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-7 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200"
          >
            Comenzar Mis Próximos Pasos →
          </button>
        </div>

        {/* Right: cards */}
        <div ref={cardsRef}>
          {cards.map((card, i) => (
            <div
              key={i}
              className="identity-card flex items-start gap-4 p-5 bg-white/5 border border-[rgba(209,171,92,0.18)] rounded-2xl mb-3 opacity-0 -translate-x-6 transition-all duration-500 hover:border-[rgba(209,171,92,0.45)]"
            >
              <div className="w-12 h-12 flex-shrink-0 rounded-full bg-[rgba(209,171,92,0.14)] flex items-center justify-center text-xl">
                {card.icon}
              </div>
              <div>
                <h4 className="font-serif font-semibold text-white text-[16px] mb-1.5">{card.title}</h4>
                <p className="font-serif text-white/60 text-[14px] leading-[1.7]">{card.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}