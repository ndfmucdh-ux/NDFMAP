import { Mail, Search, User } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function PastoralMemberDirectory({ members, search, onSearch }) {
  const { lang } = useLanguage();
  const en = lang === 'en';
  const filtered = members.filter(member => [member.full_name, member.email].some(value => value?.toLowerCase().includes(search.toLowerCase())));
  return <div className="space-y-4">
    <div className="relative max-w-lg"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
      <input aria-label={en ? 'Search members' : 'Buscar miembros'} value={search} onChange={event => onSearch(event.target.value)} placeholder={en ? 'Search members…' : 'Buscar miembros…'} className="min-h-11 w-full rounded-xl border border-calm-line bg-calm-paper py-3 pl-11 pr-4 text-sm text-calm-ink placeholder:text-calm-muted" />
    </div>
    {!filtered.length && <p className="py-8 text-center text-sm text-calm-muted">{en ? 'No matching members.' : 'No hay miembros que coincidan.'}</p>}
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{filtered.map(member => <article key={member.id} className="flex min-w-0 items-start gap-3 rounded-2xl border border-calm-line bg-calm-paper p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-calm-sand text-calm-sage">{member.avatar_url ? <img src={member.avatar_url} alt="" className="h-full w-full object-cover" /> : <User size={20} />}</div>
      <div className="min-w-0 flex-1"><h3 className="font-heading text-lg text-calm-ink">{member.full_name || (en ? 'Unnamed member' : 'Sin nombre')}</h3><p className="break-all text-xs text-calm-muted">{member.email}</p><div className="mt-2 flex flex-wrap gap-2 text-xs text-calm-sage"><span>{member.role || (en ? 'Member' : 'Miembro')}</span><span>{en ? 'Points' : 'Pts'}: {member.points || 0}</span></div></div>
      <a href={`mailto:${member.email}`} aria-label={`${en ? 'Email' : 'Enviar correo a'} ${member.full_name || member.email}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-sage"><Mail size={17} /></a>
    </article>)}</div>
  </div>;
}