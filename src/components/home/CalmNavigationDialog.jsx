import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useLanguage } from '@/context/LanguageContext';

export default function CalmNavigationDialog({ group, onClose }) {
  const { t } = useLanguage();
  return (
    <Dialog open={!!group} onOpenChange={open => !open && onClose()}>
      <DialogContent className="calm-dialog z-[110] !bg-calm-paper !text-calm-ink !border-calm-line rounded-3xl sm:rounded-3xl w-[calc(100%-2rem)] max-w-lg max-h-[85dvh] overflow-y-auto p-6 sm:p-8 font-body">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-3xl font-normal">{group?.label}</DialogTitle>
          <DialogDescription className="text-calm-muted">{t('common.continue')}</DialogDescription>
        </DialogHeader>
        <div className="divide-y divide-calm-line mt-2">
          {(group?.items || []).filter(item => item.href).map(item => (
            <div key={item.href + item.label}>
              {/^(https?:)?\/\//.test(item.href) ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={onClose} className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm hover:text-calm-sage">{item.label}<ArrowUpRight size={16} /></a>
              ) : (
                <Link to={item.href} onClick={onClose} className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm hover:text-calm-sage">{item.label.replace(/🔒\s*/g, '')}<ArrowUpRight size={16} /></Link>
              )}
              {item.sub?.map(sub => <Link key={sub.href} to={sub.href} onClick={onClose} className="flex min-h-11 items-center pl-4 text-sm text-calm-muted hover:text-calm-sage">{sub.label}</Link>)}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}