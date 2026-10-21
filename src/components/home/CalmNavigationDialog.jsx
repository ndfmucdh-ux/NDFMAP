import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useLanguage } from '@/context/LanguageContext';

const tile = 'group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-calm-line bg-calm-bg px-4 py-3 text-sm font-medium transition-all hover:-translate-y-0.5 hover:border-calm-sage hover:shadow-md';
const clean = label => label.replace(/🔒\s*|✦\s*/g, '');

/** Modern menu panel: section headings plus a grid of tappable tiles. */
export default function CalmNavigationDialog({ group, onClose }) {
  const { t } = useLanguage();
  const items = group?.items || [];
  return (
    <Dialog open={!!group} onOpenChange={open => !open && onClose()}>
      <DialogContent className="calm-dialog z-[110] !bg-calm-paper/95 backdrop-blur-xl !text-calm-ink !border-calm-line rounded-3xl sm:rounded-3xl w-[calc(100%-2rem)] max-w-2xl max-h-[85dvh] overflow-y-auto p-6 sm:p-8 font-body shadow-2xl">
        <DialogHeader className="text-left">
          <p className="text-[11px] uppercase tracking-[0.2em] text-calm-sage">{t('common.continue')}</p>
          <DialogTitle className="font-display text-4xl font-normal capitalize">{group?.label?.toLowerCase()}</DialogTitle>
          <DialogDescription className="sr-only">{group?.label}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {items.map(item => {
            if (!item.href) return <p key={item.label} className="col-span-full mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-calm-muted">{item.label}</p>;
            const external = /^(https?:)?\/\//.test(item.href);
            const body = <>{clean(item.label)}<ArrowUpRight size={16} className="text-calm-sage transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></>;
            return (
              <div key={item.href + item.label} className={item.sub ? 'col-span-full' : ''}>
                {external
                  ? <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={onClose} className={tile}>{body}</a>
                  : <Link to={item.href} onClick={onClose} className={tile}>{body}</Link>}
                {item.sub && <div className="mt-2 flex flex-wrap gap-2 pl-1">{item.sub.map(sub => <Link key={sub.href} to={sub.href} onClick={onClose} className="inline-flex min-h-10 items-center rounded-full border border-calm-line px-4 text-xs text-calm-muted hover:border-calm-sage hover:text-calm-sage">{clean(sub.label)}</Link>)}</div>}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}