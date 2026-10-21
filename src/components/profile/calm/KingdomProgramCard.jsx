import { CheckCircle2, Clock } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import { useLanguage } from '@/context/LanguageContext';

export default function KingdomProgramCard({ program }) {
  const tx = useTx();
  const { lang } = useLanguage();
  const en = lang === 'en';
  const pct = program.total ? Math.round((program.completed / program.total) * 100) : 0;
  const stats = [
    { label: tx('En curso', 'In progress'), value: program.inProgress },
    { label: tx('Completados', 'Completed'), value: program.completed },
    { label: tx('Créditos', 'Credits'), value: program.creditsTotal ? `${program.creditsEarned}/${program.creditsTotal}` : program.creditsEarned },
  ];

  return (
    <article className="rounded-2xl border border-calm-line bg-calm-bg p-4">
      <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-muted">
        {(en ? program.level_en : program.level_es) || 'Kingdom University'}{program.sigla ? ` · ${program.sigla}` : ''}
      </p>
      <h3 className="mt-1 font-display text-xl leading-snug text-calm-ink">{en ? program.name_en : program.name_es}</h3>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-calm-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-calm-sage transition-[width] duration-700" style={{ width: `${Math.max(pct, 2)}%` }} />
        </div>
        <span className="font-body text-sm font-semibold text-calm-ink">{pct}%</span>
      </div>
      <p className="mt-1 font-body text-xs text-calm-muted">{program.completed} {tx('de', 'of')} {program.total} {tx('cursos', 'courses')}</p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {stats.map(s => (
          <div key={s.label} className="rounded-xl bg-calm-paper px-2 py-3 text-center">
            <p className="font-display text-xl text-calm-ink">{s.value}</p>
            <p className="font-body text-[11px] text-calm-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="calm-chip-strip mt-4">
        {program.courses.map(c => (
          <div key={c.code} className="w-56 rounded-2xl border border-calm-line bg-calm-paper p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-[11px] font-semibold text-calm-muted">{c.code}</span>
              {c.done ? <CheckCircle2 size={15} className="text-calm-sage" /> : <Clock size={15} className="text-calm-accent" />}
            </div>
            <p className="mt-1 line-clamp-2 whitespace-normal font-body text-sm font-semibold leading-snug text-calm-ink">{en ? c.title_en : c.title_es}</p>
            <p className="mt-2 font-body text-[11px] text-calm-muted">
              {c.grade != null ? `${tx('Nota', 'Grade')}: ${c.grade}` : (c.done ? tx('Completado', 'Completed') : tx('En curso', 'In progress'))}
              {c.credits ? ` · ${c.credits} cr` : ''}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}