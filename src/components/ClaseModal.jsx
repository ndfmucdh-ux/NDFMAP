import { useState } from "react";
import { X, CheckCircle2, BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ClaseComments from "./discipulado/ClaseComments";
import ClaseQA from "./discipulado/ClaseQA";
import NaturalVoicePlayer from "./NaturalVoicePlayer";
import { claseMarkdownComponents } from "./discipulado/claseMarkdown";

const LEVEL_DOTS = { Fundamentos: "bg-emerald-500", Crecimiento: "bg-sky-500", Intermedio: "bg-amber-500", Avanzado: "bg-purple-500" };

export default function ClaseModal({ cls, onClose, isCompleted, onToggleComplete, user }) {
  const [readingMode, setReadingMode] = useState(false);
  if (!cls) return null;
  const dot = LEVEL_DOTS[cls.level] || LEVEL_DOTS.Fundamentos;

  return (
    <div role="dialog" aria-modal="true" aria-label={cls.title} className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6" onClick={onClose}>
      <div className="absolute inset-0 bg-[#0f131b]/80 backdrop-blur-md" />
      <div className={`sanctuary-night relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-3xl border border-calm-line bg-calm-bg font-body text-calm-ink shadow-[0_30px_90px_rgba(0,0,0,0.6)] ${readingMode ? "max-w-[820px]" : "max-w-[760px]"}`} onClick={e => e.stopPropagation()}>
        <div className={`reading-photo-header relative shrink-0 overflow-hidden ${readingMode ? "h-24" : "h-[240px] sm:h-[320px]"}`}>
          {!readingMode && <img src={cls.image || "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80"} alt={cls.title} className="h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-calm-bg via-calm-bg/45 to-calm-bg/10" aria-hidden="true" />
          <div className="absolute left-5 right-5 top-5 z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-calm-paper/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur"><span className={`h-2 w-2 rounded-full ${dot}`} />{cls.level}</span>
            <div className="flex gap-2">
              <button onClick={() => setReadingMode(v => !v)} aria-pressed={readingMode} aria-label="Modo lectura" className="flex h-10 w-10 items-center justify-center rounded-full bg-calm-paper/80 text-calm-ink backdrop-blur hover:text-calm-sage"><BookOpen size={15} /></button>
              <button onClick={onClose} aria-label="Cerrar clase" className="flex h-10 w-10 items-center justify-center rounded-full bg-calm-paper/80 text-calm-ink backdrop-blur hover:text-calm-sage"><X size={16} /></button>
            </div>
          </div>
          {!readingMode && <div className="absolute bottom-0 left-0 right-0 z-10 p-6 sm:p-8"><h2 className="font-heading text-3xl font-bold leading-tight sm:text-4xl">{cls.title}</h2></div>}
        </div>

        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          <div className="px-6 py-6 sm:px-8">
            {readingMode && <h2 className="mb-6 font-heading text-3xl font-bold leading-tight">{cls.title}</h2>}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-calm-line pb-5">
              <NaturalVoicePlayer title={cls.title} text={cls.content} compact={true} label="Escuchar Clase" />
              {user && (
                <button onClick={(e) => { e.stopPropagation(); onToggleComplete && onToggleComplete(); }} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors ${isCompleted ? "border-calm-sage text-calm-sage" : "border-calm-line text-calm-muted hover:border-calm-sage hover:text-calm-ink"}`}>
                  <CheckCircle2 size={14} /> {isCompleted ? "Completada" : "Completar"}
                </button>
              )}
            </div>
            <div className="clase-content mx-auto max-w-[62ch]">
              <ReactMarkdown components={claseMarkdownComponents}>{cls.content}</ReactMarkdown>
            </div>
          </div>
          <ClaseQA claseId={String(cls.dbId || cls.id)} claseTitle={cls.title} />
          <ClaseComments claseId={String(cls.dbId || cls.id)} />
        </div>
      </div>
    </div>
  );
}