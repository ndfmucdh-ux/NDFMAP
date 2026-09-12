import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { isLeaderRole } from '@/lib/roles';
import HOME_TILES from '@/data/homeTiles';
import CalmSpaceCard from '@/components/home/CalmSpaceCard';
import CalmNavigationDialog from '@/components/home/CalmNavigationDialog';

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
    <section aria-labelledby="home-spaces-heading" className="max-w-6xl mx-auto px-6 lg:px-10 py-10 lg:py-14">
      <div className="mb-8"><p className="text-calm-sage font-body text-xs uppercase tracking-widest mb-3">La vida de nuestra casa</p><h2 id="home-spaces-heading" className="font-display text-4xl font-normal text-calm-ink">Encuentra tu próximo paso.</h2></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
        {primary.map((tile, index) => <CalmSpaceCard key={tile.label} tile={{ ...tile, description: DESCRIPTIONS[tile.label] }} index={index} onOpen={setGroup} />)}
      </div>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-calm-line mt-8 pt-5 font-body text-sm text-calm-sage">
        {secondary.map(tile => <button key={tile.label} onClick={() => setGroup(tile)} className="min-h-11 hover:underline">{tile.label}</button>)}
        <Link to="/casas-de-vida" className="inline-flex items-center min-h-11 hover:underline">Casas de Vida</Link>
      </div>
      <CalmNavigationDialog group={group} onClose={() => setGroup(null)} />
    </section>
  );
}