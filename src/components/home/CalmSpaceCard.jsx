export default function CalmSpaceCard({ tile, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(tile)} className="group flex min-h-[88px] w-full items-center justify-center rounded-2xl border border-calm-line bg-calm-paper px-4 py-5 text-center transition-colors hover:border-calm-sage hover:bg-calm-sand focus-visible:outline-calm-sage sm:min-h-[112px]">
      <h3 className="metal-title font-heading text-2xl font-bold leading-tight transition-transform duration-300 group-hover:scale-105 sm:text-[1.7rem]">{tile.label}</h3>
    </button>
  );
}