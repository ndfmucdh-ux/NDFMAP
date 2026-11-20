import { Link } from 'react-router-dom';
import { ChevronRight, Edit, EyeOff, Eye } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import useTx from './useTx';
import useLongPressReveal from '@/hooks/useLongPressReveal';
import { CARD, PHOTO, SHADE } from '@/components/home/veritasCard';

/** Destination card in the home-screen style. Admins press and hold to reveal edit/hide tools. */
export default function ConnectTileCard({ section, onEdit, onHide, onShow }) {
  const { getLocalizedField } = useLanguage();
  const tx = useTx();
  const label = getLocalizedField(section, 'label');
  const tools = useLongPressReveal(Boolean(onEdit));
  return (
    <div {...tools.bind} className={section.hidden ? 'opacity-60' : ''}>
      <Link to={section.href} onClick={(e) => { if (tools.consumed()) e.preventDefault(); }} draggable={false}
        className={`${CARD} flex min-h-[8.5rem] flex-col justify-end p-4`}>
        {section.image && <img src={section.image} alt="" loading="lazy" className={PHOTO} />}
        <div className={SHADE} />
        <div className="relative flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{label}</h3>
            <p className="mt-1 line-clamp-2 font-body text-[13px] leading-snug text-[#E8E0D0]">{getLocalizedField(section, 'desc')}</p>
          </div>
          <ChevronRight size={20} className="shrink-0 text-[#D9B972]" aria-hidden="true" />
        </div>
        <span className="sr-only">{tx('Entrar', 'Enter')} {label}</span>
      </Link>
      {tools.show && (
        <div className="mt-1 flex gap-1">
          <button type="button" onClick={() => { tools.hide(); onEdit(); }} aria-label={`${tx('Editar', 'Edit')} ${label}`} className="min-h-11 px-3 text-calm-muted hover:text-[#D9B972]"><Edit size={16} /></button>
          {section.hidden
            ? <button type="button" onClick={() => { tools.hide(); onShow(); }} aria-label={`${tx('Mostrar', 'Show')} ${label}`} className="min-h-11 px-3 text-calm-muted hover:text-[#D9B972]"><Eye size={16} /></button>
            : <button type="button" onClick={() => { tools.hide(); onHide(); }} aria-label={`${tx('Ocultar', 'Hide')} ${label}`} className="min-h-11 px-3 text-calm-muted hover:text-[#D9B972]"><EyeOff size={16} /></button>}
        </div>
      )}
    </div>
  );
}