import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { isLeaderRole } from '@/lib/roles';
import HOME_TILES from '@/data/homeTiles';
import CalmSpaceCard from '@/components/home/CalmSpaceCard';
import CalmNavigationDialog from '@/components/home/CalmNavigationDialog';
import DevotionalTile from '@/components/DevotionalTile';
import HomeNextEventCard from '@/components/home/HomeNextEventCard';
import HomePlanProgressCard from '@/components/home/HomePlanProgressCard';

const DESCRIPTIONS = {
  'Próximos Pasos': 'Conoce nuestra casa y encuentra acompañamiento para comenzar.',
  Crecer: 'La Palabra, lecturas y aprendizajes para cultivar tu fe cada día.',
  Conectar: 'Comparte la vida, encuentra apoyo y ora en comunidad.',
  Ministerios: 'Un espacio para cada etapa de la vida. Un lugar para servir.',
  Vivir: 'Encuentros, mensajes y experiencias para vivir nuestra fe juntos.',
  Sembrar: 'Acompaña la misión de nuestra casa con tu generosidad.',
};
export default function HomeNavigationTiles() {
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const tiles = HOME_TILES.filter(tile => !tile.leaderOnly || isLeaderRole(user)).map(tile => ({ ...tile, items: tile.items?.filter(item => !item.leaderOnly || isLeaderRole(user)) }));
  const primary = Object.keys(DESCRIPTIONS).map(label => tiles.find(tile => tile.label === label)).filter(Boolean);
  const secondary = tiles.filter(tile => !DESCRIPTIONS[tile.label] && !tile.isScripture);
  return (
    <section aria-labelledby="home-spaces-heading" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16 text-calm-ink">
      <div className="mb-7">
        <h2 id="home-spaces-heading" className="font-heading text-3xl font-bold sm:text-4xl">La vida de nuestra casa</h2>
        <p className="mt-1 font-body text-lg text-calm-muted">Encuentra tu próximo paso.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <DevotionalTile />
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2"><HomeNextEventCard /><HomePlanProgressCard /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            {primary.map(tile => <CalmSpaceCard key={tile.label} tile={{ ...tile, description: DESCRIPTIONS[tile.label] }} onOpen={setGroup} />)}
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-2 font-body text-sm text-calm-ink">
        {secondary.map(tile => <button key={tile.label} onClick={() => setGroup(tile)} className="min-h-11 underline decoration-calm-line underline-offset-4 hover:text-calm-sage">{tile.label}</button>)}
        <Link to="/casas-de-vida" className="inline-flex min-h-11 items-center underline decoration-calm-line underline-offset-4 hover:text-calm-sage">Casas de Vida</Link>
      </div>
      <CalmNavigationDialog group={group} onClose={() => setGroup(null)} />
    </section>
  );
}