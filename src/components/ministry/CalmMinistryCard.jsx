import { Link } from 'react-router-dom';
import { ArrowUpRight, Edit, Trash2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function CalmMinistryCard({ ministry, onEdit, onDelete }) {
  const { lang, t, getLocalizedField } = useLanguage();
  const description = getLocalizedField(ministry, 'description');
  const ages = getLocalizedField(ministry, 'ages') || t('common.community');
  const editLabel = lang === 'en' ? 'Edit' : 'Editar';
  const removeLabel = lang === 'en' ? 'Remove' : 'Quitar';
  return <article className="bg-calm-paper border border-calm-line rounded-2xl overflow-hidden flex flex-col">
    {ministry.logo ? <div className="flex w-full aspect-[16/10] items-center justify-center bg-calm-slate p-6"><img src={ministry.logo} alt={ministry.name} className="max-h-full max-w-full object-contain" loading="lazy" /></div> : (ministry.image || ministry.heroImage) ? <div className="relative w-full aspect-[16/10] overflow-hidden bg-calm-slate"><img src={ministry.image || ministry.heroImage} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />{ministry.logo && <img src={ministry.logo} alt="" className="absolute bottom-4 left-4 w-20 h-20 object-contain mix-blend-screen" loading="lazy" />}</div> : ministry.logo ? <img src={ministry.logo} alt="" className="w-full aspect-[16/10] object-cover bg-calm-slate" loading="lazy" /> : <div className="bg-calm-sand p-7 font-display text-4xl text-calm-sage">{ministry.name}</div>}
    <div className="p-6 flex-1 flex flex-col"><p className="text-calm-sage text-xs tracking-widest uppercase">{ages}</p><h2 className="font-display text-3xl mt-2">{ministry.name}</h2><p className="text-sm text-calm-muted mt-3 mb-5 leading-relaxed">{description}</p><Link to={ministry.href} className="mt-auto min-h-11 flex items-center gap-2 text-calm-sage text-sm">{t('common.learnMore')} <ArrowUpRight size={16} /></Link>
      {onEdit && <div className="flex gap-3 border-t border-calm-line mt-3 pt-3"><button onClick={onEdit} aria-label={`${editLabel} ${ministry.name}`} className="min-h-11 px-3"><Edit size={16} /></button>{onDelete && <button onClick={onDelete} aria-label={`${removeLabel} ${ministry.name}`} className="min-h-11 px-3"><Trash2 size={16} /></button>}</div>}
    </div>
  </article>;
}