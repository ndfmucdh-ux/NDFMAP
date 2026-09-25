/** Pill filter row in the calm palette. options: [{ id, label }] */
export default function ConnectChips({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(o => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)} aria-pressed={value === o.id}
          className={`min-h-10 rounded-full border px-4 py-2 font-body text-xs font-semibold transition-colors ${value === o.id ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-muted hover:border-calm-sage hover:text-calm-sage'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}