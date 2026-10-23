import { User, Mail, Zap } from 'lucide-react';

function badgeFor(points) {
  if (points >= 1000) return { icon: '👑', text: 'Líder' };
  if (points >= 500) return { icon: '🛡️', text: 'Guardián' };
  if (points >= 200) return { icon: '🔥', text: 'Consistente' };
  if (points > 0) return { icon: '🌱', text: 'Paso de Fe' };
  return null;
}

export default function MemberDirectoryCard({ member, onContact, contactLabel = 'Contactar' }) {
  const pts = member.points || 0;
  const badge = badgeFor(pts);
  const name = member.profile_name || member.full_name || 'Miembro';
  return (
    <article className="rounded-2xl border border-calm-line bg-calm-paper p-5 transition-colors hover:border-calm-sage">
      <div className="flex items-center gap-4">
        <div className="relative h-14 w-14 shrink-0 rounded-full border border-calm-line bg-calm-sand">
          {member.avatar_url ? <img src={member.avatar_url} alt="" className="h-full w-full rounded-full object-cover" /> : <User size={22} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-calm-sage" />}
          {badge && <span title={badge.text} className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-calm-line bg-calm-paper text-[11px]">{badge.icon}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-base font-semibold text-calm-ink" title={name}>{name}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="rounded-full bg-calm-sand px-2 py-0.5 font-body text-[11px] font-semibold uppercase tracking-wider text-calm-sage">{member.role || 'Miembro'}</span>
            {pts > 0 && <span className="flex items-center gap-1 font-body text-xs font-semibold text-calm-accent"><Zap size={11} /> {pts}</span>}
          </div>
        </div>
      </div>
      {!member.is_me && onContact && (
        <button type="button" onClick={() => onContact(member)} className="mt-4 flex w-full items-center justify-center gap-2 border-t border-calm-line pt-3 font-body text-sm font-semibold text-calm-sage hover:text-calm-accent">
          <Mail size={14} className="shrink-0" /> {contactLabel}
        </button>
      )}
    </article>
  );
}