import { useState } from "react";

const tabs = ["Diezmo", "Ofrenda", "Misiones"];
const amounts = ["25", "50", "100", "200"];

export default function GivingSection() {
  const [activeTab, setActiveTab] = useState(0);
  const [activeAmount, setActiveAmount] = useState("50");

  return (
    <section id="generosidad" className="relative py-24 px-6 lg:px-20 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
          alt="Generosidad"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[rgba(23,20,17,0.88)]" />
      </div>

      <div className="relative z-[2] max-w-[700px] mx-auto text-center">
        <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">GENEROSIDAD</span>
        <h2 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(36px,6vw,64px)", lineHeight: 1.05 }}>
          Da con Alegría
        </h2>
        <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
        <span className="inline-block border border-[rgba(209,171,92,0.5)] text-ndfm-gold font-sans text-[12px] font-semibold tracking-wide px-4 py-2 rounded-full mb-6">
          "El Padre ama al dador alegre" — 2 Corintios 9:7
        </span>
        <p className="font-serif text-white/70 text-[17px] leading-[1.85] mb-10">
          Tu generosidad impulsa el reino del Padre en Michigan y más allá. y más allá.
        </p>

        {/* Tabs */}
        <div className="flex gap-2 justify-center mb-6 flex-wrap">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`font-sans text-[13px] font-semibold px-6 py-2.5 rounded-full border transition-all duration-200 ${
                i === activeTab
                  ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                  : "bg-transparent text-white/55 border-white/20 hover:border-white/40"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Amount chips */}
        <div className="flex gap-2 justify-center flex-wrap mb-6">
          {amounts.map((a) => (
            <button
              key={a}
              onClick={() => setActiveAmount(a)}
              className={`font-sans text-[13px] font-semibold px-5 py-2 rounded-full border transition-all duration-200 ${
                a === activeAmount
                  ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                  : "bg-[rgba(209,171,92,0.1)] text-ndfm-gold border-[rgba(209,171,92,0.35)] hover:bg-ndfm-gold hover:text-ndfm-dark hover:border-ndfm-gold"
              }`}
            >
              ${a}
            </button>
          ))}
        </div>

        <button className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[16px] px-12 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200">
          Dar Ahora ❤
        </button>
      </div>
    </section>
  );
}