/** Calm settings row with an iOS-style switch. */
export default function SettingRow({ label, desc, checked, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onChange}
      className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-calm-bg">
      <span className="min-w-0">
        <span className="block font-body text-[15px] text-calm-ink">{label}</span>
        {desc && <span className="mt-0.5 block font-body text-xs text-calm-muted">{desc}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-calm-sage" : "bg-calm-line"}`}>
        <span className={`absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-calm-paper shadow-sm transition-transform ${checked ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}