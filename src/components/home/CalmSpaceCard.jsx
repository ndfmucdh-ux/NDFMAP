import { ArrowUpRight } from 'lucide-react';

export default function CalmSpaceCard({ tile, index, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(tile)} className="group w-full text-left rounded-2xl border border-calm-line bg-calm-paper p-6 sm:p-8 hover:border-calm-sage focus-visible:outline-calm-sage transition-colors">
      <div className="flex items-center justify-between mb-5">
        <span className="font-body text-xs text-calm-accent tabular-nums">{String(index + 1).padStart(2, '0')}</span>
        <ArrowUpRight size={19} strokeWidth={1.5} className="text-calm-sage" aria-hidden="true" />
      </div>
      <h3 className="font-display text-3xl text-calm-ink font-normal mb-2">{tile.label}</h3>
      <p className="font-body text-sm leading-relaxed text-calm-muted max-w-sm">{tile.description}</p>
    </button>
  );
}