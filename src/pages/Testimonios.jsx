import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Sparkles, Video, Flame, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import ConnectHero from '@/components/conectar/ConnectHero';
import ConnectChips from '@/components/conectar/ConnectChips';
import ConnectStats from '@/components/conectar/ConnectStats';
import ConnectEmpty from '@/components/conectar/ConnectEmpty';
import TestimonyCard from '@/components/conectar/TestimonyCard';
import TestimonyForm from '@/components/conectar/TestimonyForm';
import { calmHeroGhost } from '@/components/conectar/connectStyles';
import useTx from '@/components/conectar/useTx';

const CATS = ['all', 'General', 'Sanidad', 'Provisión', 'Familia'];

export default function Testimonios() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => { setItems(await base44.entities.Testimonio.list('-created_date', 100)); setLoading(false); };
  useEffect(() => { load(); }, []);

  const submit = async (form) => {
    try {
      await base44.entities.Testimonio.create({ nombre: form.nombre, categoria: 'General', texto: form.texto, aprobado: isAdmin });
      load();
      return true;
    } catch (e) { console.error(e); toast.error(tx('Error al enviar tu testimonio.', 'Could not send your testimony.')); return false; }
  };
  const approve = async (id) => { await base44.entities.Testimonio.update(id, { aprobado: true }); load(); toast.success(tx('Testimonio aprobado.', 'Testimony approved.')); };
  const remove = async (id) => { if (!confirm(tx('¿Eliminar este testimonio?', 'Delete this testimony?'))) return; await base44.entities.Testimonio.delete(id); load(); };

  const visible = items.filter(t => t.aprobado || isAdmin);
  const filtered = filter === 'all' ? visible : visible.filter(t => t.categoria === filter);
  const stats = [
    { icon: Star, value: visible.filter(t => t.aprobado).length, label: tx('Publicados', 'Published') },
    { icon: Sparkles, value: new Set(visible.map(t => t.nombre)).size, label: tx('Voces', 'Voices') },
    ...(isAdmin ? [{ icon: Clock, value: visible.filter(t => !t.aprobado).length, label: tx('Por revisar', 'To review') }] : []),
  ];

  return (
    <SpaceFrame showHeader={false}>
      <ConnectHero pageId="testimonios" tag={tx('Testimonios', 'Testimonies')} title={tx('Testimonios', 'Testimonies')}
        subtitle={tx('Historias reales de lo que el Padre está haciendo en nuestra comunidad.', 'Real stories of what the Father is doing in our community.')}
        image="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1800&q=80">
        <Link to="/testimonios-multimedia" className={calmHeroGhost}><Video size={15} /> {tx('Testimonios en video', 'Video testimonies')}</Link>
        <Link to="/muro-de-fe" className={calmHeroGhost}><Flame size={15} /> {tx('Muro de Fe', 'Faith Wall')}</Link>
      </ConnectHero>

      <main className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:px-10">
        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ConnectStats items={stats} />
          <TestimonyForm onSubmit={submit} />
        </div>
        <div>
          <ConnectChips label={tx('Categorías', 'Categories')} value={filter} onChange={setFilter} options={CATS.map(c => ({ id: c, label: c === 'all' ? tx('Todos', 'All') : c }))} />
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {loading || !filtered.length
              ? <div className="md:col-span-2"><ConnectEmpty loading={loading} icon={Star} title={tx('Aún no hay testimonios publicados.', 'No testimonies published yet.')} text={tx('Sé el primero en compartir lo que el Padre ha hecho.', 'Be the first to share what the Father has done.')} /></div>
              : filtered.map(t => <TestimonyCard key={t.id} item={t} isAdmin={isAdmin} onApprove={() => approve(t.id)} onDelete={() => remove(t.id)} />)}
          </div>
        </div>
      </main>
    </SpaceFrame>
  );
}