const TITHE_URL = "https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec";
const AUTOBOOKS_URL = "https://app.autobooks.co/pay/nacion-de-fe-una-casa-de-hijos";

export default function GivingSection() {
  return (
    <section id="generosidad" className="relative py-24 px-6 lg:px-20 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
          alt="Generosidad"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[rgba(23,20,17,0.93)]" />
      </div>

      <div className="relative z-[2] max-w-[860px] mx-auto text-center">
        <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">GENEROSIDAD</span>
        <h2 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(36px,6vw,64px)", lineHeight: 1.05 }}>
          Da con Alegría
        </h2>
        <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
        <span className="inline-block border border-[rgba(209,171,92,0.5)] text-ndfm-gold font-sans text-[12px] font-semibold tracking-wide px-4 py-2 rounded-full mb-6">
          "El Padre ama al dador alegre" — 2 Corintios 9:7
        </span>
        <p className="font-serif text-white/70 text-[17px] leading-[1.85] mb-10">
          Tu generosidad impulsa el reino del Padre en Michigan y más allá.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={TITHE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[16px] px-10 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 text-center"
          >
            Dar con Tithe.ly ❤️
          </a>
          <a
            href={AUTOBOOKS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-transparent border-2 border-ndfm-gold text-ndfm-gold font-sans font-bold text-[16px] px-10 py-4 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 text-center"
          >
            Dar con Autobooks 🏪
          </a>
        </div>

        <p className="mt-6 font-sans text-[11px] text-white/30">
          Transacciones seguras. Apple Pay, tarjetas de crédito y más disponibles.
        </p>
      </div>
    </section>
  );
}