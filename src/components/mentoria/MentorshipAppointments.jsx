import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
export default function MentorshipAppointments() {
  const { user } = useAuth();
  const { data = [], isPending, isError } = useQuery({ queryKey: ['mentorship-appointments', user?.id], queryFn: () => base44.entities.SolicitudMentoria.filter({ $or: [{ user_email: user.email }, { mentor_email: user.email }] }, '-created_date', 100), enabled: !!user });
  if (!user) return null;
  return <section className="max-w-5xl mx-auto px-5 py-6"><h2 className="font-display text-3xl mb-4">Mis encuentros solicitados</h2>{isPending ? <p role="status">Cargando encuentros…</p> : isError ? <p role="alert">No pudimos cargar tus encuentros.</p> : !data.length ? <p className="text-calm-muted text-sm">Las citas que solicites aparecerán aquí.</p> : <div className="grid sm:grid-cols-2 gap-4">{data.map(item => <article key={item.id} className="p-5 border border-calm-line rounded-2xl bg-calm-paper"><h3 className="font-display text-2xl">{item.mentor_name}</h3><p className="text-sm text-calm-muted mt-2">{item.date} · {item.time}</p><p className="text-sm mt-2">{item.status}</p>{item.notes && <p className="text-sm mt-3">{item.notes}</p>}</article>)}</div>}</section>;
}