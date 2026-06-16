export default function HomeSectionFallback({ height = 120 }) {
  return (
    <div
      className="w-full rounded-3xl bg-white/[0.02]"
      style={{ minHeight: height }}
      aria-hidden="true"
    />
  );
}