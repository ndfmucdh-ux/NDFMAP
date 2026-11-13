import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Film, Heart, MonitorPlay } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ConnectHero from '@/components/conectar/ConnectHero';
import { calmHeroGhost } from '@/components/conectar/connectStyles';
import ClipsGrid from '@/components/clips/ClipsGrid';
import ClipPlayer from '@/components/clips/ClipPlayer';
import ClipUploadForm from '@/components/clips/ClipUploadForm';
import { CLIP_CATEGORIES, SAVED_TAB } from '@/components/clips/clipConfig';
import useClipFavorites from '@/components/clips/useClipFavorites';

export default function ClipsMedia() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const qc = useQueryClient();
  const [category, setCategory] = useState('Todos');
  const [openIndex, setOpenIndex] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const { savedIds, isSaved, toggle } = useClipFavorites(user);
  const savedTab = category === SAVED_TAB;

  const { data: clips = [], isPending } = useQuery({
    queryKey: ['video-clips', category, savedTab ? savedIds : null],
    queryFn: () => {
      if (savedTab && !savedIds.length) return [];
      const query = savedTab ? { published: true, id: { $in: savedIds } } : category === 'Todos' ? { published: true } : { published: true, category };
      return base44.entities.VideoClip.filter(query, '-created_date', 100);
    },
  });

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('clip');
    if (!id || !clips.length || openIndex !== null) return;
    const i = clips.findIndex(c => c.id === id);
    if (i >= 0) setOpenIndex(i);
  }, [clips]);

  const refresh = () => qc.invalidateQueries({ queryKey: ['video-clips'] });
  const handleDelete = async (clip) => {
    if (!window.confirm(`¿Eliminar "${clip.title}"?`)) return;
    await base44.entities.VideoClip.delete(clip.id);
    setOpenIndex(null);
    toast.success('Clip eliminado');
    refresh();
  };

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen font-body">
      <Nav />
      <ConnectHero pageId="clips" back="/home" backLabel="Inicio" tag="Clips"
        title="Clips de Mensajes" subtitle="Momentos poderosos de la predicación, para ver, guardar y compartir."
        image="https://images.unsplash.com/photo-1478147427282-58a87a120781?w=1600&q=80">
        <Link to="/videos" className={calmHeroGhost}><MonitorPlay size={14} /> Videos del canal</Link>
        {isAdmin && <button onClick={() => setShowForm(true)} className={calmHeroGhost}><Plus size={14} /> Subir clip</button>}
      </ConnectHero>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:px-10 lg:py-10">
        <div className="calm-chip-strip mb-5" role="tablist" aria-label="Categorías">
          {['Todos', SAVED_TAB, ...CLIP_CATEGORIES].map(c => (
            <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors ${category === c ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink hover:border-calm-sage'}`}>
              {c === SAVED_TAB && <Heart size={14} className={category === c ? 'fill-current' : ''} />}
              {c}{c === SAVED_TAB && savedIds.length > 0 && ` (${savedIds.length})`}
            </button>
          ))}
        </div>

        {isPending ? (
          <div role="status" aria-label="Cargando clips" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="aspect-[9/14] animate-pulse rounded-2xl bg-calm-sand motion-reduce:animate-none" />)}
          </div>
        ) : !clips.length ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-calm-line bg-calm-paper px-6 py-16 text-center">
            <Film size={28} className="text-calm-sage" />
            <h2 className="font-heading text-xl font-bold">{savedTab ? 'Aún no tienes clips guardados' : 'Aún no hay clips aquí'}</h2>
            <p className="text-sm text-calm-muted">{savedTab ? 'Toca el corazón en cualquier clip para guardarlo en tu lista.' : 'Los nuevos clips aparecerán en esta sección.'}</p>
          </div>
        ) : (
          <ClipsGrid key={category} clips={clips} onOpen={(clip) => setOpenIndex(clips.findIndex(c => c.id === clip.id))} isSaved={isSaved} onToggleSave={toggle} />
        )}
      </main>

      <Footer />
      {openIndex !== null && (
        <ClipPlayer clips={clips} index={openIndex} onChange={setOpenIndex} onClose={() => { setOpenIndex(null); refresh(); }} canDelete={isAdmin} onDelete={handleDelete} />
      )}
      {showForm && <ClipUploadForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); toast.success('Clip publicado'); refresh(); }} />}
    </div>
  );
}