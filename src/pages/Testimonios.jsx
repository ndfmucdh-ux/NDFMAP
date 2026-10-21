import { useSearchParams } from 'react-router-dom';
import { Flame, Video } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import ConnectHero from '@/components/conectar/ConnectHero';
import FaithWallFeed from '@/components/testimonios/FaithWallFeed';
import VideoTestimonyFeed from '@/components/testimonios/VideoTestimonyFeed';
import useTx from '@/components/conectar/useTx';

/** Testimonios + Muro de Fe in one place: written posts and video stories. */
export default function Testimonios() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [params, setParams] = useSearchParams();
  const tab = params.get('area') === 'video' ? 'video' : 'muro';
  const tabs = [
    { id: 'muro', icon: Flame, label: tx('Muro de Fe', 'Faith Wall') },
    { id: 'video', icon: Video, label: tx('En video', 'On video') },
  ];

  return (
    <SpaceFrame showHeader={false}>
      <ConnectHero pageId="testimonios" tag={tx('Conectar', 'Connect')} title={tx('Testimonios', 'Testimonies')}
        subtitle={tx('Celebra y comparte lo que el Padre está haciendo en nuestra familia.', 'Celebrate and share what the Father is doing in our family.')}
        image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1800&q=80" />

      <main className="px-5 py-10 lg:px-10 lg:py-12">
        <div role="tablist" aria-label={tx('Tipo de testimonio', 'Testimony type')} className="mx-auto mb-10 flex w-full max-w-sm rounded-full border border-calm-line bg-calm-paper p-1">
          {tabs.map(({ id, icon: Icon, label }) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setParams(id === 'muro' ? {} : { area: id }, { replace: true })}
              className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full font-body text-sm font-semibold transition-colors ${tab === id ? 'bg-calm-sage text-calm-paper' : 'text-calm-muted hover:text-calm-ink'}`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
        {tab === 'video' ? <VideoTestimonyFeed user={user} isAdmin={isAdmin} /> : <FaithWallFeed user={user} isAdmin={isAdmin} />}
      </main>
    </SpaceFrame>
  );
}