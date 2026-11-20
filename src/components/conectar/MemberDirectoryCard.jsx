import { User, Mail, Zap } from 'lucide-react';

function badgeFor(points) {
  if (points >= 1000) return { icon: '👑', text: 'Líder' };
  if (points >= 500) return { icon: '🛡️', text: 'Guardián' };
  if (points >= 200) return { icon: '🔥', text: 'Consistente' };
  if (points > 0) return { icon: '🌱', text: 'Paso de Fe' };
  return null;
}

/** Compact Veritas member row: black-and-white avatar, gold role, contact on the right. */
export default function MemberDirectoryCard({ member, onContact, contactLabel = 'Contactar' }) {
  const pts = member.points || 0;
  const badge = badgeFor(pts);
  const name = member.profile_name || member.full_name || 'Miembro';
  return (
    <article className="gold-glow flex items-center gap-3 rounded-2xl border border-[#D9B972]/30 bg-calm-paper p-3">
      <div className="relative h-12 w-12 shrink-0 rounded-full border border-[#D9B972]/40 bg-calm-sand">
        {member.avatar_url ? <img src={member.avatar_url} alt="" className="h-full w-full rounded-full object-cover [filter:grayscale(1)_contrast(1.1)]" /> : <User size={20} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#D9B972]" />}
        {badge && <span title={badge.text} className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-calm-line bg-calm-paper text-[10px]">{badge.icon}</span>}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-base font-medium normal-case tracking-normal text-calm-ink" title={name}>{name}</p>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="font-body text-[10px] font-semibold uppercase tracking-wider text-[#D9B972]">{member.role || 'Miembro'}</span>
          {pts > 0 && <span className="flex items-center gap-1 font-body text-[11px] font-semibold text-calm-muted"><Zap size={10} /> {pts}</span>}
        </div>
      </div>
      {!member.is_me && onContact && (
        <button type="button" onClick={() => onContact(member)} aria-label={`${contactLabel}: ${name}`} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#D9B972] px-3.5 font-body text-xs font-semibold text-[#1c1a18]">
          <Mail size={13} className="shrink-0" /> {contactLabel}
        </button>
      )}
    </article>
  );
}