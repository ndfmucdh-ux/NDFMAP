import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import AccountGate from '@/components/shared/AccountGate';
export default function MyEventRegistrations() {
  const { user } = useAuth();
  const { data = [], isPending, isError, refetch } = useQuery({ queryKey: ['event-registrations', user?.id], queryFn: () => base44.entities.RegistroEvento.filter({ email: user.email }, '-created_date', 100), enabled: !!user });
  if (!user) return <AccountGate title="Tus inscripciones" message="Inicia sesión para consultar tus registros." />;
  return <div className="max-w-4xl mx-auto px-5 space-y-4">
    {isPending ? <p role="status">Cargando inscripciones…</p> : isError ? <div role="alert">No pudimos cargar tus registros. <button onClick={() => refetch()} className="underline min-h-11">Reintentar</button></div> : !data.length ? <p className="text-calm-muted py-10">Todavía no tienes inscripciones. Elige un encuentro en la agenda para comenzar.</p> : data.map(item => <article key={item.id} className="p-6 bg-calm-paper border border-calm-line rounded-2xl"><h2 className="font-display text-2xl">{item.evento}</h2><p className="text-sm text-calm-muted mt-2">{item.evento_date || 'Fecha por confirmar'} · {item.personas || 1} persona(s)</p><p className="text-sm text-calm-sage mt-2">Estado: {item.status || 'registrado'}</p>{item.notas && <p className="text-sm mt-3">{item.notas}</p>}</article>)}
  </div>;
}