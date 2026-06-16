export default function PageLoader() {
  return (
    <div className="fixed inset-0 bg-ndfm-dark flex items-center justify-center" role="status" aria-live="polite" aria-label="Cargando página" aria-busy="true">
      <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full motion-safe:animate-spin motion-reduce:animate-none" aria-hidden="true" />
      <span className="sr-only">Cargando página…</span>
    </div>
  );
}