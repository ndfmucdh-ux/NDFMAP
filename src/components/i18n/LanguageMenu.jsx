import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Globe, X } from 'lucide-react';
import LanguageToggle from '@/components/LanguageToggle';
import { useLanguage } from '@/context/LanguageContext';

export default function LanguageMenu() {
  const [open, setOpen] = useState(false);
  const { t, lang } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const close = event => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);

  return <>
    <button type="button" onClick={() => setOpen(true)} aria-label={t('language.choose')} aria-expanded={open} className="min-h-11 min-w-11 px-2.5 flex items-center justify-center gap-1.5 rounded-full border bg-calm-paper hover:bg-calm-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage" style={{ color: '#A6801C', borderColor: 'rgba(209,171,92,0.45)' }}>
      <Globe size={18} strokeWidth={2} /><span className="text-xs font-bold uppercase">{lang}</span>
    </button>
    {open && createPortal(
      <div className="fixed inset-0 z-[300]" role="presentation">
        <button aria-label={t('common.close')} onClick={() => setOpen(false)} className="absolute inset-0 w-full h-full bg-calm-ink/20 cursor-default" />
        <section role="dialog" aria-modal="true" aria-label={t('language.choose')} className="absolute right-4 top-[calc(env(safe-area-inset-top)+4.5rem)] w-64 rounded-2xl border border-calm-line bg-calm-paper p-3 text-calm-ink shadow-xl">
          <div className="flex items-center justify-between px-2 pb-2"><h2 className="font-display text-xl">{t('language.label')}</h2><button autoFocus onClick={() => setOpen(false)} aria-label={t('common.close')} className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-calm-sand"><X size={18} /></button></div>
          <LanguageToggle onPicked={() => setOpen(false)} />
        </section>
      </div>, document.body
    )}
  </>;
}