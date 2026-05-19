export default function ScriptureSection() {
  return (
    <section className="py-8 pb-16 lg:py-16 lg:pb-16 px-4 lg:px-20">
      <div className="max-w-[800px] mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-px bg-ndfm-gold/30" />
          <div className="w-2 h-2 rounded-full bg-ndfm-gold/60" />
          <div className="w-10 h-px bg-ndfm-gold/30" />
        </div>
        <p className="font-serif font-black text-ndfm-gold leading-snug" style={{ fontSize: "clamp(26px, 5vw, 48px)" }}>
          Jeremías 29:11
        </p>
        <div className="w-8 h-0.5 bg-ndfm-gold/30 mx-auto mt-6 mb-4" />
        <p className="font-serif text-white/30 text-[13px] tracking-wider uppercase">
          Palabra para esta temporada
        </p>
      </div>
    </section>
  );
}