export default function ScriptureSection() {
  return (
    <section className="py-6 lg:py-12 px-4 lg:px-20">
      <div className="max-w-[700px] mx-auto">
        <div className="relative bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.25)] rounded-2xl lg:rounded-[2rem] p-8 md:p-12 text-center shadow-xl overflow-hidden">
          {/* Decorative glow */}
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-ndfm-gold/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-ndfm-gold/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-6 h-px bg-ndfm-gold/40" />
              <div className="w-1.5 h-1.5 rounded-full bg-ndfm-gold" />
              <div className="w-6 h-px bg-ndfm-gold/40" />
            </div>
            <blockquote className="font-serif font-black text-white mb-5" style={{ fontSize: "clamp(18px,3.5vw,30px)", lineHeight: 1.35 }}>
              "Porque yo sé los planes que tengo para vosotros —declara el Señor— planes de bienestar y no de calamidad, para daros un futuro y una esperanza."
            </blockquote>
            <div className="w-6 h-0.5 bg-ndfm-gold mx-auto mb-3" />
            <span className="font-sans font-bold text-ndfm-gold tracking-[3px] text-[10px] uppercase">Jeremías 29:11</span>
          </div>
        </div>
      </div>
    </section>
  );
}