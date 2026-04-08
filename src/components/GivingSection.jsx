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

        <div className="flex flex-col sm:flex-row gap-5 justify-center items-stretch">
          <a
            href={TITHE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-3 bg-[#1e2a4a] border-2 border-[#1e2a4a] text-white font-sans font-bold text-[15px] px-10 py-5 rounded-2xl hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 text-center min-w-[220px] shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
          >
            <span className="font-sans text-[11px] font-semibold tracking-[2px] text-white/60 uppercase">Sembrar en</span>
            <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/c4a13389b_uuid9DB66BB1-2E32-4F56-8CAA-C780AFD4164Acode001library1type1mode1loctruecaptrue.jpg" alt="Tithe.ly" className="h-10 object-contain" />
          </a>
          <a
            href={AUTOBOOKS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-3 bg-white border-2 border-white text-ndfm-dark font-sans font-bold text-[15px] px-10 py-5 rounded-2xl hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 text-center min-w-[220px] shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
          >
            <span className="font-sans text-[11px] font-semibold tracking-[2px] text-ndfm-dark/50 uppercase">Sembrar en</span>
            <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b97d02512_uuid873CAAE0-C908-4CAA-8513-11EA4C50DBF9code001library1type1mode1loctruecaptrue.jpeg" alt="Mercantile Bank of Michigan" className="h-10 object-contain" />
          </a>
        </div>

        <p className="mt-6 font-sans text-[11px] text-white/30">
          Transacciones seguras. Apple Pay, tarjetas de crédito y más disponibles.
        </p>
      </div>
    </section>
  );
}