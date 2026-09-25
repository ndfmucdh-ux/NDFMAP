/** Quiet stat strip: items [{ icon, value, label }] */
export default function ConnectStats({ items }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3">
      {items.map(({ icon: Icon, value, label }) => (
        <div key={label} className="flex items-center gap-3 rounded-2xl border border-calm-line bg-calm-paper px-4 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-sage"><Icon size={17} aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="font-display text-2xl leading-none text-calm-ink">{value}</p>
            <p className="mt-1 truncate font-body text-xs text-calm-muted">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}