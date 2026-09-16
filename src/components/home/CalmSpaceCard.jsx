export default function CalmSpaceCard({ tile, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(tile)} className="group flex h-full w-full flex-col rounded-2xl border border-calm-line bg-calm-paper p-4 text-left transition-colors hover:border-calm-sage hover:bg-calm-sand focus-visible:outline-calm-sage">
      <h3 className="font-heading text-base font-bold leading-snug text-calm-ink sm:text-lg">{tile.label}</h3>
      <p className="mt-1.5 font-body text-xs leading-relaxed text-calm-muted line-clamp-2">{tile.description}</p>
    </button>
  );
}