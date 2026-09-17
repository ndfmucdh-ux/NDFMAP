import { Highlighter, Bookmark, MessageSquare, ArrowLeftRight, Info, Link2, Languages, Image, Share2 } from 'lucide-react';

const COLORS = [
  { c: 'yellow', bg: 'bg-yellow-400' }, { c: 'pink', bg: 'bg-pink-400' }, { c: 'green', bg: 'bg-green-400' }, { c: 'blue', bg: 'bg-blue-400' },
  { c: 'purple', bg: 'bg-purple-400' }, { c: 'orange', bg: 'bg-orange-400' }, { c: 'red', bg: 'bg-red-400' }, { c: 'teal', bg: 'bg-teal-400' },
];

/** Compact, wrap-safe verse toolbar: actions in a scroll-free wrapping row, highlight swatches below. */
export default function VerseActionSheet({ t, isDark, isSaved, hlColor, noteOpen, onHighlight, onSave, onNote, onCompare, onExplain, onRefs, onStudy, onImage, onShare }) {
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
  const idle = isDark ? 'text-white/70' : 'text-black/60';
  return (
    <div className={`mt-2 w-full rounded-2xl border p-2 ${isDark ? 'bg-[#211F1A] border-white/10' : 'bg-white border-[#E0D6C2]'}`}>
      <div className="flex flex-wrap justify-center gap-1">
        {actions.map(a => (
          <button key={a.label} onClick={a.onClick} title={a.label} aria-label={a.label} aria-pressed={a.active} className={`min-h-11 min-w-11 flex items-center justify-center rounded-xl transition-colors ${a.active ? 'text-ndfm-gold bg-ndfm-gold/15' : idle} active:bg-ndfm-gold/10`}>
            <a.icon size={17} className={a.fill && a.active ? 'fill-current' : ''} />
          </button>
        ))}
      </div>
      <div className={`flex flex-wrap justify-center gap-1 pt-2 mt-1 border-t ${isDark ? 'border-white/10' : 'border-black/5'}`}>
        {COLORS.map(({ c, bg }) => (
          <button key={c} onClick={() => onHighlight(c)} aria-label={t('bible.actions.color', { color: c })} aria-pressed={hlColor === c} className="min-h-11 min-w-11 flex items-center justify-center">
            <span aria-hidden="true" className={`block w-5 h-5 rounded-full ${bg} ${hlColor === c ? 'ring-2 ring-offset-2 ring-ndfm-gold ring-offset-transparent' : ''}`} />
          </button>
        ))}
      </div>
    </div>
  );
}