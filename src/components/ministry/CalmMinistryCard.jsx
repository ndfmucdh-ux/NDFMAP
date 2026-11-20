import { Link } from 'react-router-dom';
import { Edit, Trash2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import useLongPressReveal from '@/hooks/useLongPressReveal';
import { CARD, PHOTO, SHADE } from '@/components/home/veritasCard';

/** Compact Veritas ministry card. Admins press and hold to reveal edit / remove. */
export default function CalmMinistryCard({ ministry, onEdit, onDelete }) {
  const { lang, t, getLocalizedField } = useLanguage();
  const ages = getLocalizedField(ministry, 'ages') || t('common.community');
  const tools = useLongPressReveal(!!onEdit);
  const photo = ministry.image || ministry.heroImage;
  return (
    <div {...tools.bind} onClickCapture={(e) => { if (tools.consumed()) { e.stopPropagation(); e.preventDefault(); } }}>
      <Link to={ministry.href} className={`${CARD} flex min-h-[9.5rem] flex-col justify-end p-3`}>
        {photo && <img src={photo} alt="" loading="lazy" className={PHOTO} />}
        <div className={SHADE} />
        {ministry.logo && <img src={ministry.logo} alt="" loading="lazy" className="absolute left-1/2 top-3 h-14 w-24 -translate-x-1/2 object-contain mix-blend-screen" />}
        <div className="relative">
          <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B972]">{ages}</p>
          <h2 className="mt-0.5 line-clamp-2 font-display text-lg font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{ministry.name}</h2>
        </div>
      </Link>
      {tools.show && onEdit && (
        <div className="mt-1 flex gap-1">
          <button type="button" onClick={(e) => { tools.hide(); onEdit(e); }} aria-label={`${lang === 'en' ? 'Edit' : 'Editar'} ${ministry.name}`} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted"><Edit size={16} /></button>
          {onDelete && <button type="button" onClick={(e) => { tools.hide(); onDelete(e); }} aria-label={`${lang === 'en' ? 'Remove' : 'Quitar'} ${ministry.name}`} className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"><Trash2 size={16} /></button>}
        </div>
      )}
    </div>
  );
}