import { useQuery } from '@tanstack/react-query';
import { Loader2, ExternalLink } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { base44 } from '@/api/base44Client';
import { calmCard, calmSecondary, calmEyebrow } from '@/components/conectar/connectStyles';
import FacebookPostCard from './FacebookPostCard';

const fmt = (n) => new Intl.NumberFormat('es-US', { notation: 'compact' }).format(n || 0);

export default function FacebookPagePanel({ pageId }) {
  const { data, isPending, error } = useQuery({
    queryKey: ['fb-page', pageId],
    queryFn: async () => (await base44.functions.invoke('facebookPagesData', { action: 'detail', pageId })).data,
    staleTime: 10 * 60 * 1000,
  });

  if (isPending) return <div role="status" className="flex justify-center py-16"><Loader2 className="animate-spin text-calm-sage" aria-label="Cargando" /></div>;
  if (error) return <p className="py-10 text-center font-body text-sm text-red-700">{error.response?.data?.error || 'No se pudo cargar la página.'}</p>;

  const stats = [['Seguidores', data.followers], ['Vistas', data.totals.views], ['Alcance', data.totals.reach], ['Interacciones', data.totals.engagements]];
  const daily = data.viewsDaily.map((d) => ({ ...d, label: new Date(`${d.date}T12:00:00`).toLocaleDateString('es-US', { month: 'short', day: 'numeric' }) }));

  return (
    <div className="space-y-4">
      <section className={`${calmCard} p-6`}>
        <p className={calmEyebrow}>Últimos 28 días</p>
        <h2 className="mt-1 font-heading text-2xl">{data.name}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(([label, n]) => <div key={label} className="rounded-2xl bg-calm-sand/60 p-4"><p className="font-heading text-2xl">{fmt(n)}</p><p className="font-body text-xs text-calm-muted">{label}</p></div>)}
        </div>
        {daily.length > 0 && (
          <div className="mt-5 h-48">
            <p className="mb-2 font-body text-xs font-semibold text-calm-muted">Vistas por día</p>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily}><XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={20} /><YAxis tick={{ fontSize: 11 }} width={36} /><Tooltip /><Area dataKey="value" name="Vistas" stroke="hsl(var(--calm-sage))" fill="hsl(var(--calm-sage) / 0.2)" /></AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        <p className="mt-3 font-body text-xs text-calm-muted">Facebook actualiza estas cifras cada 24 horas aprox.; pueden diferir un poco de Meta Business Suite.</p>
        {data.link && <a href={data.link} target="_blank" rel="noopener noreferrer" className={`${calmSecondary} mt-4`}><ExternalLink size={15} />Ver en Facebook</a>}
      </section>
      <h3 className="font-heading text-xl">Publicaciones recientes</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.posts.map((p) => <FacebookPostCard key={p.id} post={p} />)}
      </div>
      {!data.posts.length && <p className="font-body text-sm text-calm-muted">Sin publicaciones recientes.</p>}
    </div>
  );
}