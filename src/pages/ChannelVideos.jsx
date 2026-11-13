import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, MonitorPlay, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ConnectHero from '@/components/conectar/ConnectHero';
import { calmHeroGhost } from '@/components/conectar/connectStyles';
import ChannelVideoCard from '@/components/channel/ChannelVideoCard';
import ChannelVideoPlayer from '@/components/channel/ChannelVideoPlayer';

const PAGE = 24;

export default function ChannelVideos() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const qc = useQueryClient();
  const [open, setOpen] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [limit, setLimit] = useState(PAGE);

  const { data, isPending } = useQuery({
    queryKey: ['channel-videos', limit],
    queryFn: () => base44.entities.ChannelVideo.filter({ hidden: { $ne: true } }, { sort: '-published_at', limit }),
  });
  const videos = data?.items || [];

  const sync = async () => {
    setSyncing(true);
    try {
      const res = await base44.functions.invoke('syncChannelVideos', {});
      toast.success(`Canal actualizado: ${res.data.created} nuevos, ${res.data.updated} actualizados`);
      qc.invalidateQueries({ queryKey: ['channel-videos'] });
    } catch (e) {
      toast.error(e.response?.data?.error || 'No se pudo actualizar el canal');
    } finally { setSyncing(false); }
  };

  return (
    <div className="min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <ConnectHero pageId="videos-canal" back="/home" backLabel="Inicio" tag="Media" title="Videos del Canal"
        subtitle="Predicaciones y momentos de Nación de Fe Michigan, en un solo lugar."
        image="https://images.unsplash.com/photo-1478147427282-58a87a120781?w=1600&q=80">
        {isAdmin && (
          <button type="button" onClick={sync} disabled={syncing} className={calmHeroGhost}>
            {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Actualizar canal
          </button>
        )}
      </ConnectHero>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:px-10 lg:py-10">
        <p className="mb-5 text-xs text-calm-muted">Videos y estadísticas de YouTube.</p>
        {isPending ? (
          <div role="status" aria-label="Cargando videos" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="aspect-video animate-pulse rounded-2xl bg-calm-sand motion-reduce:animate-none" />)}
          </div>
        ) : !videos.length ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-calm-line bg-calm-paper px-6 py-16 text-center">
            <MonitorPlay size={28} className="text-calm-sage" />
            <h2 className="font-heading text-xl font-bold">Aún no hay videos</h2>
            <p className="text-sm text-calm-muted">{isAdmin ? 'Toca "Actualizar canal" para traer los videos.' : 'Los nuevos videos aparecerán aquí.'}</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) => <ChannelVideoCard key={v.id} video={v} onOpen={setOpen} />)}
            </div>
            {data?.has_more && (
              <div className="mt-6 flex justify-center">
                <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="min-h-11 rounded-full border border-calm-line bg-calm-paper px-6 text-sm font-semibold hover:border-calm-sage">Ver más</button>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
      {open && <ChannelVideoPlayer video={open} onClose={() => setOpen(null)} />}
    </div>
  );
}