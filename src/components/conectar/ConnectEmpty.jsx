/** Empty / loading / sign-in state card for Conectar pages. */
export default function ConnectEmpty({ icon: Icon, title, text, loading, children }) {
  if (loading) {
    return (
      <div role="status" className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-calm-line border-t-calm-sage" />
      </div>
    );
  }
  return (
    <div className="rounded-3xl border border-dashed border-calm-line bg-calm-paper px-6 py-14 text-center">
      {Icon && <Icon size={36} className="mx-auto mb-4 text-calm-sage" aria-hidden="true" />}
      <p className="font-display text-2xl text-calm-ink">{title}</p>
      {text && <p className="mx-auto mt-2 max-w-md font-body text-sm leading-relaxed text-calm-muted">{text}</p>}
      {children && <div className="mt-6 flex justify-center">{children}</div>}
    </div>
  );
}