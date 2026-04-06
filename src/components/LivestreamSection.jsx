export default function LivestreamSection() {
  return (
    <section id="envivo" className="relative py-24 px-6 lg:px-20 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1501386761578-eaa54b9bbca8?w=1600&q=80"
          alt="Worship"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(23,20,17,0.92)] via-[rgba(23,20,17,0.80)] to-[rgba(23,20,17,0.70)]" />
      </div>

      <div className="relative z-[2] max-w-[800px]">
        <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">EN VIVO</span>
        <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(32px,5vw,58px)", lineHeight: 1.1 }}>
          Transmisión en Vivo · NDFM
        </h2>
        <div className="w-8 h-0.5 bg-ndfm-gold mb-6" />
        <p className="font-serif text-white/70 text-[17px] leading-[1.85] max-w-[520px] mb-10">
          Únete cada domingo a las 10:30 AM o mira bajo demanda en cualquier momento. La iglesia te espera, donde sea que estés.
        </p>

        <div className="flex gap-4 flex-wrap mb-14">
          <a
            href="https://www.youtube.com/@naciondefe"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 flex items-center gap-2"
          >
            <span>▶</span> Ver en Vivo Ahora
          </a>
          <button className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.65)] font-sans font-bold text-[15px] px-8 py-4 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] transition-all duration-200">
            Ver Archivos de Sermones →
          </button>
        </div>

        {/* App download */}
        <div className="border-t border-white/10 pt-8">
          <p className="font-sans text-[11px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-4">Descarga la App NDFM</p>
          <div className="flex gap-4 flex-wrap">
            <a
              href="#"
              className="flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl px-5 py-3 transition-all duration-200"
            >
              <span className="text-2xl">🍎</span>
              <div>
                <p className="font-sans text-[10px] text-white/50 leading-none">Disponible en</p>
                <p className="font-sans text-[14px] font-bold text-white leading-tight">App Store</p>
              </div>
            </a>
            <a
              href="#"
              className="flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl px-5 py-3 transition-all duration-200"
            >
              <span className="text-2xl">▶</span>
              <div>
                <p className="font-sans text-[10px] text-white/50 leading-none">Disponible en</p>
                <p className="font-sans text-[14px] font-bold text-white leading-tight">Google Play</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}