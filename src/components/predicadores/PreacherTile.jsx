import { ArrowRight, Mic, Pencil } from 'lucide-react';

/**
 * One clean card per preacher — a single surface, image on top, details below.
 * Replaces the previous overlapping double-card treatment.
 */
export default function PreacherTile({ name, role, bio, image, badge, messages, onOpen, onEdit, posY = 25, ctaLabel }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-calm-line bg-calm-paper transition-colors hover:border-calm-sage">
      <div className="relative aspect-[4/5] sm:aspect-[5/4] overflow-hidden bg-calm-sand">
        {image ? (
          <img src={image} alt={name} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: `center ${posY}%` }} />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-[72px] text-calm-sage">{name?.charAt(0) || '?'}</div>
        )}
        {badge && (
          <span className="absolute left-4 top-4 rounded-full bg-calm-slate/90 px-3 py-1 font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-calm-paper">{badge}</span>
        )}
        {onEdit && (
          <button onClick={onEdit} aria-label={`Editar ${name}`} className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white/80 backdrop-blur">
            <Pencil size={14} />
          </button>
        )}
      </div>
      <div className="p-6">
        <h3 className="font-display text-[30px] leading-tight text-calm-ink">{name}</h3>
        {role && <p className="mt-1 font-body text-xs font-semibold uppercase tracking-[0.12em] text-calm-sage">{role}</p>}
        {bio && <p className="mt-2 line-clamp-3 font-body text-sm leading-relaxed text-calm-muted">{bio}</p>}
        {messages > 0 && (
          <p className="mt-2 flex items-center gap-1.5 font-body text-xs text-calm-muted"><Mic size={12} className="text-calm-sage" /> {messages}</p>
        )}
        {onOpen && (
          <button onClick={onOpen} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-body text-sm font-semibold text-calm-sage">
            {ctaLabel} <ArrowRight size={13} />
          </button>
        )}
      </div>
    </article>
  );
}