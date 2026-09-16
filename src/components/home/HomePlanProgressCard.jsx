import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

export default function HomePlanProgressCard() {
  const { user } = useAuth();
  const { data: progress } = useQuery({
    queryKey: ['home-plan-progress', user?.email],
    enabled: !!user?.email,
    queryFn: async () => (await base44.entities.PlanLecturaProgreso.filter({ user_email: user.email, completed: false }, '-updated_date', 1))[0] || null,
    staleTime: 300000,
  });
  const totalDays = Math.max(progress?.current_day || 0, (progress?.completed_days || []).length, 1);
  const pct = progress ? Math.min(100, Math.round(((progress.completed_days || []).length / Math.max(totalDays, 7)) * 100)) : 0;
  const r = 34, c = 2 * Math.PI * r;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-calm-line bg-calm-paper p-5 font-body text-calm-ink">
      <h3 className="font-heading text-xl font-bold">Plan de lectura</h3>
      <div className="mt-3 flex flex-1 items-center gap-4">
        <div className="min-w-0 flex-1 text-sm text-calm-muted">
          {progress ? <><p className="font-semibold text-calm-ink line-clamp-2">{progress.plan_title}</p><p className="mt-1">Día {progress.current_day} · {(progress.completed_days || []).length} completados</p></> : <p>Comienza un plan y sigue tu progreso aquí.</p>}
        </div>
        <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0 -rotate-90" role="img" aria-label={`${pct}% completado`}>
          <circle cx="40" cy="40" r={r} fill="none" stroke="hsl(var(--calm-sand))" strokeWidth="9" />
          <circle cx="40" cy="40" r={r} fill="none" stroke="hsl(var(--calm-sage))" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} />
        </svg>
      </div>
      <Link to={progress ? '/planes-lectura?plan=' + encodeURIComponent(progress.plan_id) : '/planes-lectura'} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-3 text-sm underline decoration-calm-line underline-offset-4 hover:text-calm-sage">{progress ? 'Continuar plan' : 'Ver planes'} <ArrowUpRight size={15} /></Link>
    </article>
  );
}