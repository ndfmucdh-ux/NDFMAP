import { useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ConnectHero from '@/components/conectar/ConnectHero';
import { calmSecondary } from '@/components/conectar/connectStyles';
import MentorCard from '@/components/mentoria/MentorCard';
import MentorRequestModal from '@/components/mentoria/MentorRequestModal';
import MentorAdminForm from '@/components/mentoria/MentorAdminForm';
import MentorshipAppointments from '@/components/mentoria/MentorshipAppointments';

export default function MinisterioMentores() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [requesting, setRequesting] = useState(null);
  const [editing, setEditing] = useState(null);
  const { data: mentors = [], isPending, refetch } = useQuery({ queryKey: ['mentor-profiles'], queryFn: () => base44.entities.MentorPerfil.list('-created_date', 50) });

  const request = (m) => { if (!user) { base44.auth.redirectToLogin(window.location.href); return; } setRequesting(m); };
  const remove = async (m) => {
    if (!confirm('¿Eliminar este perfil de mentor?')) return;
    await base44.entities.MentorPerfil.delete(m.id);
    toast.success('Mentor eliminado.');
    refetch();
  };

  return (
    <div className="min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <ConnectHero pageId="ministerio_mentores" tag="Mentoría" title="Caminar acompañado" subtitle="Elige un mentor, cuéntale qué buscas y propón tu primer encuentro." image="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1600&q=80" back="/crecer" backLabel="Crecer">
        {isAdmin && <button type="button" onClick={() => setEditing({})} className={calmSecondary}><Plus size={15} /> Añadir mentor</button>}
      </ConnectHero>
      <div className="pt-6"><MentorshipAppointments /></div>
      <section className="mx-auto max-w-6xl px-5 py-6 lg:px-10">
        <h2 className="font-heading text-2xl font-bold">Mentores</h2>
        {isPending ? <p role="status" className="mt-3 text-sm text-calm-muted">Cargando mentores…</p>
          : !mentors.length ? <div className="mt-4 rounded-2xl border border-calm-line bg-calm-paper p-10 text-center"><Users size={36} className="mx-auto text-calm-line" /><p className="mt-3 text-sm text-calm-muted">El directorio de mentores se está actualizando.</p></div>
          : <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{mentors.map(m => <MentorCard key={m.id} mentor={m} isAdmin={isAdmin} onRequest={() => request(m)} onEdit={() => setEditing(m)} onDelete={() => remove(m)} />)}</div>}
      </section>
      {requesting && <MentorRequestModal mentor={requesting} user={user} onClose={() => setRequesting(null)} />}
      {editing && isAdmin && <MentorAdminForm mentor={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refetch(); }} />}
      <Footer />
    </div>
  );
}