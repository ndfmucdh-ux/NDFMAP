import { ArrowRight, Mic, Pencil } from 'lucide-react';

/**
 * One clean card per preacher — a single surface, image on top, details below.
 * Replaces the previous overlapping double-card treatment.
 */
export default function PreacherTile({ name, role, bio, image, badge, messages, onOpen, onEdit, posY = 25, ctaLabel }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-ndfm-surface transition-colors hover:border-ndfm-gold/35">
      <div className="relative aspect-[4/5] sm:aspect-[5/4] overflow-hidden bg-ndfm-charcoal">
        {image ? (
          <img src={image} alt={name} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: `center ${posY}%` }} />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-serif text-[56px] text-ndfm-gold/30">{name?.charAt(0) || '?'}</div>
        )}
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-ndfm-gold backdrop-blur">{badge}</span>
        )}
        {onEdit && (
          <button onClick={onEdit} aria-label={`Editar ${name}`} className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white/80 backdrop-blur">
            <Pencil size={14} />
          </button>
        )}
      </div>
      <div className="p-6">
        <h3 className="font-serif text-[22px] font-bold leading-tight text-white">{name}</h3>
        {role && <p className="mt-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-ndfm-gold">{role}</p>}
        {bio && <p className="mt-2 line-clamp-3 font-sans text-[13px] leading-relaxed text-white/60">{bio}</p>}
        {messages > 0 && (
          <p className="mt-2 flex items-center gap-1.5 font-sans text-[11px] text-white/40"><Mic size={12} className="text-ndfm-gold" /> {messages}</p>
        )}
        {onOpen && (
          <button onClick={onOpen} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-sans text-[12px] font-bold text-ndfm-gold">
            {ctaLabel} <ArrowRight size={13} />
          </button>
        )}
      </div>
    </article>
  );
}