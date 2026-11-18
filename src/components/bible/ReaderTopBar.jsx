/** Compact reader bar: current passage on the left, reader tools on the right. */
export default function ReaderTopBar({ title, children }) {
  return (
    <div className="sticky top-0 z-30 border-b border-calm-line bg-calm-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-3 py-2 lg:px-8">
        <h1 className="truncate font-cinzel text-base font-semibold text-calm-ink">{title}</h1>
        <div className="flex shrink-0 items-center gap-2">{children}</div>
      </div>
    </div>
  );
}