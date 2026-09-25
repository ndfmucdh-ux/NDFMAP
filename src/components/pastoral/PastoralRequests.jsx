import { Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function PastoralRequests({ petitions }) {
  const { lang } = useLanguage();
  const en = lang === 'en';
  if (!petitions.length) return <p className="py-8 text-center text-sm text-calm-muted">{en ? 'No recent prayer requests.' : 'No hay peticiones recientes.'}</p>;
  return <div className="grid gap-4 md:grid-cols-2">{petitions.map(petition => <article key={petition.id} className="rounded-2xl border border-calm-line bg-calm-paper p-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs"><span className="rounded-full bg-calm-sand px-3 py-1 text-calm-sage">{petition.categoria}</span><span className="text-calm-muted">{new Date(petition.created_date).toLocaleDateString(lang)}</span></div>
    <h3 className="mb-2 font-heading text-lg text-calm-ink">{petition.anonimo ? (en ? 'Anonymous' : 'Anónimo') : petition.nombre || (en ? 'Anonymous' : 'Anónimo')}</h3>
    <p className="whitespace-pre-wrap text-sm leading-relaxed text-calm-ink">{petition.texto}</p>
    <p className="mt-4 flex items-center gap-2 border-t border-calm-line pt-3 text-xs text-calm-muted"><Heart size={14} className="text-calm-sage" />{en ? 'Praying' : 'Orando'}: {petition.praying_count || 0}</p>
  </article>)}</div>;
}