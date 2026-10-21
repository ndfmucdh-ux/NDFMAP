import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import AppointmentCard from '@/components/mentoria/AppointmentCard';

/** Meetings the member requested or, for mentors, received — with add-to-calendar actions. */
export default function MentorshipAppointments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data = [], isPending, isError } = useQuery({
    queryKey: ['mentorship-appointments', user?.id],
    queryFn: () => base44.entities.SolicitudMentoria.filter({ $or: [{ user_email: user.email }, { mentor_email: user.email }] }, '-created_date', 50),
    enabled: !!user,
  });
  const setStatus = async (item, status) => {
    await base44.entities.SolicitudMentoria.update(item.id, { status });
    queryClient.invalidateQueries({ queryKey: ['mentorship-appointments'] });
    toast.success(status === 'confirmada' ? 'Encuentro confirmado.' : 'Encuentro cancelado.');
  };
  if (!user) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 pb-4 lg:px-10">
      <h2 className="font-heading text-2xl font-bold text-calm-ink">Mis encuentros</h2>
      {isPending ? <p role="status" className="mt-3 text-sm text-calm-muted">Cargando encuentros…</p>
        : isError ? <p role="alert" className="mt-3 text-sm text-calm-muted">No pudimos cargar tus encuentros.</p>
        : !data.length ? <p className="mt-3 text-sm text-calm-muted">Cuando solicites un encuentro con un mentor aparecerá aquí, listo para guardarlo en tu calendario.</p>
        : <div className="mt-4 grid gap-4 sm:grid-cols-2">{data.map(item => <AppointmentCard key={item.id} item={item} isMentor={item.mentor_email === user.email} onStatus={s => setStatus(item, s)} />)}</div>}
    </section>
  );
}