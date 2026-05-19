export default function ScriptureSection() {
  return (
    <section className="py-4 lg:py-8 px-4 lg:px-20">
      <div className="max-w-[600px] mx-auto text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-px bg-ndfm-gold/30" />
          <div className="w-1.5 h-1.5 rounded-full bg-ndfm-gold/50" />
          <div className="w-6 h-px bg-ndfm-gold/30" />
        </div>
        <p className="font-serif font-black text-ndfm-gold leading-snug" style={{ fontSize: "clamp(18px, 4vw, 32px)" }}>
          Jeremías 29:11
        </p>
        <p className="font-serif text-white/25 text-[10px] tracking-wider uppercase mt-2">
          Palabra para esta temporada
        </p>
      </div>
    </section>
  );
}