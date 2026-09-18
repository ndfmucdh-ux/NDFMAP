import { useState } from 'react';
import { Search } from 'lucide-react';
import SearchModal from '@/components/SearchModal';
import { useLanguage } from '@/context/LanguageContext';

/** Search pill shown at the end of every hub's tab row (replaces the old header search icon). */
export default function SpaceSearchButton() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  return <>
    <button type="button" onClick={() => setOpen(true)} aria-label={t('nav.search')} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-calm-line bg-calm-paper px-4 text-sm text-calm-ink hover:border-calm-sage hover:text-calm-sage">
      <Search size={16} strokeWidth={1.8} />{t('nav.search')}
    </button>
    <SearchModal isOpen={open} onClose={() => setOpen(false)} />
  </>;
}