/** Calm profile card shell: eyebrow icon, title, optional action, content. */
export default function ProfileCard({ icon: Icon, title, eyebrow, action, children, className = '' }) {
  return (
    <section className={`gold-glow rounded-3xl border border-calm-line bg-calm-paper p-5 sm:p-6 ${className}`}>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-calm-sand text-calm-sage">
              <Icon size={18} />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-sage">{eyebrow}</p>}
            <h2 className="font-display text-[22px] leading-tight text-calm-ink">{title}</h2>
          </div>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}