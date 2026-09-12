import { Link } from 'react-router-dom';
import { ArrowUpRight, Edit, Trash2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
export default function CalmCommunityCard({ section, onEdit, onDelete }) {
  const { lang, t, getLocalizedField } = useLanguage();
  const label = getLocalizedField(section, 'label');
  const editLabel = lang === 'en' ? 'Edit' : 'Editar';
  const removeLabel = lang === 'en' ? 'Remove' : 'Quitar';
  return <article className="rounded-2xl border border-calm-line bg-calm-paper p-6 flex flex-col">
    <h2 className="font-display text-3xl">{label}</h2><p className="text-sm leading-relaxed text-calm-muted mt-3 mb-5">{getLocalizedField(section, 'desc')}</p>
    <Link to={section.href} className="mt-auto flex gap-2 items-center text-calm-sage text-sm min-h-11">{t('common.explore')} <ArrowUpRight size={16} /></Link>
    {onEdit && <div className="flex gap-2 mt-3 border-t border-calm-line pt-3"><button onClick={onEdit} aria-label={`${editLabel} ${label}`} className="min-h-11 px-3"><Edit size={16} /></button><button onClick={onDelete} aria-label={`${removeLabel} ${label}`} className="min-h-11 px-3"><Trash2 size={16} /></button></div>}
  </article>;
}