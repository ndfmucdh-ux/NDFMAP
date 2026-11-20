/** Veritas profile card shell: gold hairline border and glow, compact header, gold icon. */
export default function ProfileCard({ icon: Icon, title, eyebrow, action, children, className = '' }) {
  return (
    <section className={`gold-glow rounded-2xl border border-[#D9B972]/30 bg-calm-paper p-4 sm:p-5 ${className}`}>
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {Icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D9B972]/15 text-[#D9B972]">
              <Icon size={17} />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <p className="font-body text-[10px] font-semibold uppercase tracking-widest text-[#D9B972]">{eyebrow}</p>}
            <h2 className="font-display text-xl font-medium normal-case leading-tight tracking-normal text-calm-ink">{title}</h2>
          </div>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}