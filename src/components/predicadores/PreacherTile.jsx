import { ChevronRight, Mic, Pencil } from 'lucide-react';
import useLongPressReveal from '@/hooks/useLongPressReveal';

/** Compact Veritas row per preacher: black-and-white portrait, name, gold role. Admin edit appears on long-press. */
export default function PreacherTile({ name, role, bio, image, badge, messages, onOpen, onEdit, posY = 25, ctaLabel }) {
  const tools = useLongPressReveal(Boolean(onEdit));
  return (
    <article {...tools.bind} className="gold-glow relative overflow-hidden rounded-2xl border border-[#D9B972]/25 bg-calm-paper">
      <div role={onOpen ? 'button' : undefined} tabIndex={onOpen ? 0 : undefined} aria-label={ctaLabel ? `${ctaLabel}: ${name}` : undefined}
        onClick={() => { if (!tools.consumed() && onOpen) onOpen(); }}
        onKeyDown={(e) => { if (onOpen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(); } }}
        className="flex cursor-pointer items-center gap-3 p-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-calm-sand">
          {image ? (
            <img src={image} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover [filter:grayscale(1)_contrast(1.1)]" style={{ objectPosition: `center ${posY}%` }} />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-4xl text-[#D9B972]">{name?.charAt(0) || '?'}</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          {badge && <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-calm-muted">{badge}</p>}
          <h3 className="font-display text-lg font-medium normal-case leading-tight tracking-normal text-calm-ink">{name}</h3>
          {role && <p className="mt-0.5 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D9B972]">{role}</p>}
          {bio && <p className="mt-1 line-clamp-2 font-body text-xs leading-snug text-calm-muted">{bio}</p>}
          {messages > 0 && <p className="mt-1 flex items-center gap-1 font-body text-[11px] text-calm-muted"><Mic size={11} style={{ color: '#D9B972' }} /> {messages}</p>}
        </div>
        {onOpen && <ChevronRight size={18} className="shrink-0 text-[#D9B972]" aria-hidden="true" />}
      </div>
      {tools.show && (
        <div className="flex border-t border-calm-line px-3 py-1">
          <button onClick={() => { tools.hide(); onEdit(); }} aria-label={`Editar ${name}`} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:text-[#D9B972]"><Pencil size={15} /></button>
        </div>
      )}
    </article>
  );
}