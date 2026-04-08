import { useState } from "react";

const TITHE_URL = "https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec";
const AUTOBOOKS_URL = "https://app.autobooks.co/pay/nacion-de-fe-una-casa-de-hijos";

export default function GivingSection() {
  const [showEmbed, setShowEmbed] = useState(false);
  const [showAutobooks, setShowAutobooks] = useState(false);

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

        {/* Giving method buttons */}
        {!showEmbed && !showAutobooks && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setShowEmbed(true)}
              className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[16px] px-10 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200"
            >
              Dar con Tithe.ly ❤
            </button>
            <button
              onClick={() => setShowAutobooks(true)}
              className="bg-transparent border-2 border-ndfm-gold text-ndfm-gold font-sans font-bold text-[16px] px-10 py-4 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] active:scale-[0.97] transition-all duration-200"
            >
              Dar con Autobooks 🏦
            </button>
          </div>
        )}

        {/* Tithe.ly embed */}
        {showEmbed && (
          <div className="mt-4">
            <div className="relative rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.35)] shadow-[0_0_60px_rgba(209,171,92,0.1)]">
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />
              <div className="bg-[#1C1916] px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                    alt="NDFM"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-sans text-[12px] font-bold text-white leading-none">Nación de Fe Michigan</p>
                    <p className="font-sans text-[10px] text-ndfm-gold/70 leading-none mt-0.5">Dar con Alegría</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEmbed(false)}
                  className="font-sans text-[11px] text-white/40 hover:text-white transition-colors px-3 py-1 rounded-full border border-white/10 hover:border-white/30"
                >
                  ✕ Cerrar
                </button>
              </div>
              <iframe
                src={TITHE_URL}
                title="Dar a Nación de Fe Michigan"
                className="w-full bg-white"
                style={{ height: "620px", border: "none" }}
                allow="payment"
              />
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />
            </div>
            <p className="mt-4 font-sans text-[11px] text-white/30">
              Transacciones seguras procesadas por{" "}
              <span className="text-ndfm-gold/60">Tithe.ly</span>. Tus datos están protegidos.
            </p>
          </div>
        )}

        {/* Autobooks embed */}
        {showAutobooks && (
          <div className="mt-4">
            <div className="relative rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.35)] shadow-[0_0_60px_rgba(209,171,92,0.1)]">
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />
              <div className="bg-[#1C1916] px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                    alt="NDFM"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-sans text-[12px] font-bold text-white leading-none">Nación de Fe Michigan</p>
                    <p className="font-sans text-[10px] text-ndfm-gold/70 leading-none mt-0.5">Dar con Autobooks</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAutobooks(false)}
                  className="font-sans text-[11px] text-white/40 hover:text-white transition-colors px-3 py-1 rounded-full border border-white/10 hover:border-white/30"
                >
                  ✕ Cerrar
                </button>
              </div>
              <iframe
                src={AUTOBOOKS_URL}
                title="Dar a Nación de Fe Michigan - Autobooks"
                className="w-full bg-white"
                style={{ height: "700px", border: "none" }}
                allow="payment"
              />
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />
            </div>
            <p className="mt-4 font-sans text-[11px] text-white/30">
              Transacciones seguras procesadas por{" "}
              <span className="text-ndfm-gold/60">Autobooks</span>. Tus datos están protegidos.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}