import { useQuery } from '@tanstack/react-query';
import { Loader2, ExternalLink, Users, CalendarClock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { base44 } from '@/api/base44Client';
import { calmCard, calmSecondary, calmEyebrow } from '@/components/conectar/connectStyles';
import FormQuestionCard from './FormQuestionCard';

export default function FormSummaryPanel({ formId }) {
  const { data, isPending, error } = useQuery({
    queryKey: ['gform-summary', formId],
    queryFn: async () => (await base44.functions.invoke('googleFormsData', { action: 'summary', formId })).data,
    staleTime: 5 * 60 * 1000,
  });

  if (isPending) return <div role="status" className="flex justify-center py-16"><Loader2 className="animate-spin text-calm-sage" aria-label="Cargando" /></div>;
  if (error) return <p className="py-10 text-center font-body text-sm text-red-700">{error.response?.data?.error || 'No se pudo cargar el formulario.'}</p>;

  const last = data.lastResponse ? new Date(data.lastResponse).toLocaleString('es-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  const trend = data.trend.map((t) => ({ ...t, label: new Date(`${t.week}T12:00:00`).toLocaleDateString('es-US', { month: 'short', day: 'numeric' }) }));

  return (
    <div className="space-y-4">
      <section className={`${calmCard} p-6`}>
        <p className={calmEyebrow}>Resumen</p>
        <h2 className="mt-1 font-heading text-2xl">{data.title}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-calm-sand/60 p-4"><Users size={18} className="text-calm-sage" /><p className="mt-2 font-heading text-2xl">{data.total}</p><p className="font-body text-xs text-calm-muted">respuestas</p></div>
          <div className="rounded-2xl bg-calm-sand/60 p-4"><CalendarClock size={18} className="text-calm-sage" /><p className="mt-2 font-body text-sm font-semibold">{last}</p><p className="font-body text-xs text-calm-muted">última respuesta</p></div>
        </div>
        {trend.length > 0 && (
          <div className="mt-5 h-48">
            <p className="mb-2 font-body text-xs font-semibold text-calm-muted">Respuestas por semana</p>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={28} /><Tooltip /><Bar dataKey="count" name="Respuestas" fill="hsl(var(--calm-sage))" radius={[6, 6, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          {data.responderUri && <a href={data.responderUri} target="_blank" rel="noopener noreferrer" className={calmSecondary}><ExternalLink size={15} />Abrir formulario</a>}
          <a href={data.editUrl} target="_blank" rel="noopener noreferrer" className={calmSecondary}><ExternalLink size={15} />Editar en Google</a>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        {data.questions.map((q) => <FormQuestionCard key={q.id} q={q} total={data.total} />)}
      </div>
    </div>
  );
}