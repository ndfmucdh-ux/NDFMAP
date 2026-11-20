import React from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ClaseComments from "./discipulado/ClaseComments";
import ClaseQA from "./discipulado/ClaseQA";
import NaturalVoicePlayer from "./NaturalVoicePlayer";
import { claseMarkdownComponents } from "./discipulado/claseMarkdown";

const LEVEL_DOTS = { Fundamentos: "bg-emerald-500", Crecimiento: "bg-sky-500", Intermedio: "bg-amber-500", Avanzado: "bg-purple-500" };

export default function ClaseCard({ cls, isOpen, onToggle, isCompleted, onToggleComplete, user }) {
  const dot = LEVEL_DOTS[cls.level] || LEVEL_DOTS.Fundamentos;

  return (
    <article className={`gold-glow group relative flex flex-col overflow-hidden rounded-2xl border bg-calm-paper text-calm-ink transition-colors ${isOpen ? "border-[#D9B972]/70" : "border-calm-line"}`}>
      <div role="button" tabIndex={0} aria-label={`Abrir clase: ${cls.title}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }} onClick={onToggle} className="reading-photo-header relative h-[112px] [filter:grayscale(1)_contrast(1.1)] cursor-pointer overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
        <img src={cls.image || "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80"} alt="" loading="lazy" className="mono-card-photo h-full w-full object-cover group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-calm-ink/50 via-transparent to-transparent" aria-hidden="true" />
        <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-calm-paper/90 px-3 py-1.5 font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-calm-ink backdrop-blur"><span className={`h-2 w-2 rounded-full ${dot}`} />{cls.level}</span>
          {isCompleted && <span className="inline-flex items-center gap-1 rounded-full bg-calm-paper/90 px-3 py-1.5 font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-calm-sage backdrop-blur"><CheckCircle2 size={11} /> Completada</span>}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 font-display text-lg font-medium normal-case leading-tight tracking-normal">{cls.title}</h3>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-calm-line pt-3 font-body text-xs">
          {user ? (
            <button type="button" onClick={(e) => { e.stopPropagation(); onToggleComplete && onToggleComplete(); }} className={`inline-flex min-h-11 items-center gap-1.5 text-xs ${isCompleted ? "text-calm-sage" : "text-calm-muted hover:text-calm-ink"}`}><CheckCircle2 size={14} /> {isCompleted ? "Completada" : "Marcar completada"}</button>
          ) : <span />}
          <button type="button" onClick={onToggle} className="inline-flex min-h-11 items-center gap-1.5 underline decoration-calm-line underline-offset-4 hover:text-calm-sage">Abrir clase <ArrowUpRight size={15} /></button>
        </div>
      </div>

      {isOpen && (
        <div className="sanctuary-night border-t border-calm-line bg-calm-bg text-calm-ink">
          <div className="px-6 py-8 md:px-10 md:py-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <NaturalVoicePlayer title={cls.title} text={cls.content} compact={true} label="Escuchar Clase" />
            </div>
            <div className="clase-content max-w-none">
              <ReactMarkdown components={claseMarkdownComponents}>{cls.content}</ReactMarkdown>
            </div>
          </div>
          <ClaseQA claseId={String(cls.dbId || cls.id)} claseTitle={cls.title} />
          <ClaseComments claseId={String(cls.dbId || cls.id)} />
        </div>
      )}
    </article>
  );
}