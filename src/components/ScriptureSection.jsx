export default function ScriptureSection() {
  return (
    <section className="py-24 px-6 lg:px-20 bg-ndfm-dark">
      <div className="max-w-[800px] mx-auto text-center">
        <div className="w-px h-12 bg-ndfm-gold/30 mx-auto mb-8" />
        <blockquote className="font-serif font-black text-white mb-6" style={{ fontSize: "clamp(22px,4vw,40px)", lineHeight: 1.3 }}>
          "Porque yo sé los planes que tengo para vosotros —declara el Señor— planes de bienestar y no de calamidad, para daros un futuro y una esperanza."
        </blockquote>
        <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-4" />
        <span className="font-sans font-bold text-ndfm-gold tracking-[3px] text-[11px] uppercase">Jeremías 29:11</span>
        <div className="w-px h-12 bg-ndfm-gold/30 mx-auto mt-8" />
      </div>
    </section>
  );
}