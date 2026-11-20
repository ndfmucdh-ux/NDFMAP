import { Highlighter, Bookmark, MessageSquare, ArrowLeftRight, Info, Link2, Languages, Image, Share2 } from 'lucide-react';

const COLORS = [
  { c: 'yellow', bg: 'bg-yellow-400' }, { c: 'pink', bg: 'bg-pink-400' }, { c: 'green', bg: 'bg-green-400' }, { c: 'blue', bg: 'bg-blue-400' },
  { c: 'purple', bg: 'bg-purple-400' }, { c: 'orange', bg: 'bg-orange-400' }, { c: 'red', bg: 'bg-red-400' }, { c: 'teal', bg: 'bg-teal-400' },
];

/** Compact verse toolbar: one tight row of tools, then the color dots. No motion, so it opens instantly. */
export default function VerseActionSheet({ t, isSaved, hlColor, noteOpen, onHighlight, onSave, onNote, onCompare, onExplain, onRefs, onStudy, onImage, onShare }) {
  const actions = [
    { icon: Highlighter, label: t('bible.actions.highlight'), onClick: () => onHighlight(hlColor || 'yellow') },
    { icon: Bookmark, label: t('bible.actions.save'), onClick: onSave, active: isSaved, fill: true },
    { icon: MessageSquare, label: t('bible.actions.note'), onClick: onNote, active: noteOpen },
    { icon: ArrowLeftRight, label: t('bible.actions.compare'), onClick: onCompare },
    { icon: Info, label: t('bible.actions.explain'), onClick: onExplain },
    { icon: Link2, label: t('bible.actions.references'), onClick: onRefs },
    { icon: Languages, label: t('bible.actions.study'), onClick: onStudy },
    { icon: Image, label: t('bible.actions.image'), onClick: onImage },
    { icon: Share2, label: t('bible.actions.share'), onClick: onShare },
  ];
  return (
    <div className="mt-1 w-full rounded-xl border border-calm-line bg-calm-paper px-1 py-0.5">
      <div className="flex flex-wrap items-center justify-between">
        {actions.map(a => (
          <button key={a.label} onClick={a.onClick} title={a.label} aria-label={a.label} aria-pressed={a.active}
            className={`flex h-10 min-h-10 w-10 min-w-10 items-center justify-center rounded-lg ${a.active ? 'bg-calm-sage/15 text-calm-sage' : 'text-calm-muted'} active:bg-calm-sand`}>
            <a.icon size={16} className={a.fill && a.active ? 'fill-current' : ''} />
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-calm-line px-2">
        {COLORS.map(({ c, bg }) => (
          <button key={c} onClick={() => onHighlight(c)} aria-label={t('bible.actions.color', { color: c })} aria-pressed={hlColor === c} className="flex h-9 min-h-9 w-9 min-w-9 items-center justify-center">
            <span aria-hidden="true" className={`block h-4 w-4 rounded-full ${bg} ${hlColor === c ? 'ring-2 ring-calm-ink ring-offset-1 ring-offset-calm-paper' : ''}`} />
          </button>
        ))}
      </div>
    </div>
  );
}