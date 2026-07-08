export default function ContentSkeletonGrid({ count = 6, className = "" }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`} aria-label="Cargando contenido">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-3xl border border-white/10 bg-white/[0.03] overflow-hidden animate-pulse">
          <div className="h-48 bg-white/[0.07]" />
          <div className="p-6 space-y-4">
            <div className="h-3 w-24 rounded-full bg-ndfm-gold/20" />
            <div className="h-5 w-4/5 rounded-full bg-white/10" />
            <div className="space-y-2">
              <div className="h-3 w-full rounded-full bg-white/8" />
              <div className="h-3 w-2/3 rounded-full bg-white/8" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}