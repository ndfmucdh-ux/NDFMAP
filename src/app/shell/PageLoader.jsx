/** Route loading state: stays inside the persistent shell (header/tab bar remain) on the page surface. */
export default function PageLoader() {
  return (
    <div className="min-h-[100dvh]" style={{ backgroundColor: 'var(--app-bg)' }} role="status" aria-busy="true">
      <span className="sr-only">Cargando página</span>
    </div>
  );
}