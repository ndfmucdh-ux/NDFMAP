import BackButton from '@/components/BackButton';

/** Minimal reader bar (Veritas style): back on the left, reader tools on the right. No title or hero. */
export default function ReaderTopBar({ children }) {
  return (
    <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-3 pt-3 lg:px-8">
      <BackButton fallback="/crecer" iconOnly />
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}