import { Link } from 'react-router-dom';
import { ArrowUpRight, Edit, EyeOff } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import useTx from './useTx';

/** Photo-hero destination card (matches ministry cards). */
export default function ConnectTileCard({ section, onEdit, onHide }) {
  const { getLocalizedField } = useLanguage();
  const tx = useTx();
  const label = getLocalizedField(section, 'label');
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-calm-line bg-calm-paper transition-colors hover:border-calm-sage">
      <Link to={section.href} className="relative block aspect-[16/10] overflow-hidden bg-calm-slate" tabIndex={-1} aria-hidden="true">
        {section.image && <img src={section.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
        <span className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-3xl leading-tight text-calm-ink">{label}</h3>
        <p className="mb-5 mt-2 font-body text-sm leading-relaxed text-calm-muted">{getLocalizedField(section, 'desc')}</p>
        <Link to={section.href} className="mt-auto inline-flex min-h-11 items-center gap-2 font-body text-sm font-semibold text-calm-sage">
          {tx('Entrar', 'Enter')} <span className="sr-only">{label}</span><ArrowUpRight size={16} aria-hidden="true" />
        </Link>
        {onEdit && (
          <div className="mt-3 flex gap-2 border-t border-calm-line pt-3">
            <button type="button" onClick={onEdit} aria-label={`${tx('Editar', 'Edit')} ${label}`} className="min-h-11 px-3 text-calm-muted hover:text-calm-sage"><Edit size={16} /></button>
            <button type="button" onClick={onHide} aria-label={`${tx('Ocultar', 'Hide')} ${label}`} className="min-h-11 px-3 text-calm-muted hover:text-calm-sage"><EyeOff size={16} /></button>
          </div>
        )}
      </div>
    </article>
  );
}