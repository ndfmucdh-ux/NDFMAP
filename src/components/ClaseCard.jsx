import React from "react";
import { ArrowUpRight, CheckCircle2, Circle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ClaseComments from "./discipulado/ClaseComments";
import ClaseQA from "./discipulado/ClaseQA";
import NaturalVoicePlayer from "./NaturalVoicePlayer";
import { claseMarkdownComponents } from "./discipulado/claseMarkdown";

/** Compact Veritas class card: black-and-white photo, gold level label, one action row. */
export default function ClaseCard({ cls, isOpen, onToggle, isCompleted, onToggleComplete, user }) {
  return (
    <article className={`gold-glow group relative flex flex-col overflow-hidden rounded-2xl border bg-[#0d0c0b] text-[#FAF5EB] transition-colors ${isOpen ? "border-[#D9B972]/70" : "border-[#D9B972]/30"}`}>
      <div role="button" tabIndex={0} aria-label={`Abrir clase: ${cls.title}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }} onClick={onToggle}
        className="relative h-[92px] cursor-pointer overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D9B972]">
        <img src={cls.image || "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80"} alt="" loading="lazy" className="h-full w-full object-cover opacity-60 [filter:grayscale(1)_contrast(1.1)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" aria-hidden="true" />
        <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-0.5 font-body text-[9px] font-semibold uppercase tracking-[0.14em] text-[#D9B972]">{cls.level}</span>
      </div>

      <div className="flex flex-1 flex-col p-2.5">
        <h3 className="line-clamp-2 font-display text-[15px] font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{cls.title}</h3>
        <div className="mt-auto flex items-center justify-between pt-1">
          {user ? (
            <button type="button" aria-label={isCompleted ? "Quitar completada" : "Marcar completada"} onClick={(e) => { e.stopPropagation(); onToggleComplete && onToggleComplete(); }}
              className="flex h-9 w-9 items-center justify-center text-[#D9B972]">{isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}</button>
          ) : <span />}
          <button type="button" aria-label="Abrir clase" onClick={onToggle} className="flex h-9 w-9 items-center justify-center text-[#D9B972]"><ArrowUpRight size={18} /></button>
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