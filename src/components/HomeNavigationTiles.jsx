import { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { isLeaderRole } from '@/lib/roles';
import HOME_TILES from '@/data/homeTiles';
import { isHiddenDestination } from '@/components/navigation/navigationVisibility';
import CalmSpaceCard from '@/components/home/CalmSpaceCard';
import CalmNavigationDialog from '@/components/home/CalmNavigationDialog';
import DevotionalTile from '@/components/DevotionalTile';
import HomeNextEventCard from '@/components/home/HomeNextEventCard';
import { MetalGoldDefs } from '@/components/home/tileIcons.jsx';
import { useLanguage } from '@/context/LanguageContext';

const PRIMARY = ['Próximos Pasos', 'Crecer', 'Conectar', 'Ministerios', 'Vivir', 'Sembrar'];

export default function HomeNavigationTiles() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [group, setGroup] = useState(null);
  const tiles = HOME_TILES.filter(tile => !tile.leaderOnly || isLeaderRole(user)).map(tile => ({ ...tile, items: tile.items?.filter(item => (!item.leaderOnly || isLeaderRole(user)) && !isHiddenDestination(item.href)) })).filter(tile => !isHiddenDestination(tile.href));
  const primary = PRIMARY.map(label => tiles.find(tile => tile.label === label)).filter(Boolean);
  const secondary = tiles.filter(tile => !PRIMARY.includes(tile.label) && !tile.isScripture);
  return (
    <section aria-labelledby="home-spaces-heading" className="relative mx-auto max-w-6xl px-5 py-6 sm:px-8 lg:px-10 lg:py-12 text-calm-ink">
      <MetalGoldDefs />
      <div className="mb-4">
        <h2 id="home-spaces-heading" className="metal-title font-heading text-3xl font-bold sm:text-4xl">{t('home.spaces.title')}</h2>
        <p className="mt-1 font-body text-base text-calm-muted sm:text-lg">{t('home.spaces.subtitle')}</p>
      </div>
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <DevotionalTile />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {primary.map(tile => tile.label === 'Vivir'
            ? <HomeNextEventCard key={tile.label} tile={tile} onOpen={setGroup} />
            : <CalmSpaceCard key={tile.label} tile={tile} onOpen={setGroup} />)}
          {secondary.map(tile => <CalmSpaceCard key={tile.label} tile={tile} onOpen={setGroup} />)}
          <CalmSpaceCard to="/casas-de-vida" tile={{ label: 'Casas de Vida' }} />
        </div>
      </div>
      <CalmNavigationDialog group={group} onClose={() => setGroup(null)} />
    </section>
  );
}