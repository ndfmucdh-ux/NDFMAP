import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import NavModal from "./NavModal";
import { useAuth } from "@/lib/AuthContext";
import { nativeHaptics } from "@/lib/native";
import { LEADER_ROLES } from "@/lib/roles";
import HOME_TILES from "@/data/homeTiles";

// Tile data imported from data/homeTiles.js

function TileItem({ tile, onOpenModal, onNavigate }) {
  const hasItems = tile.items && tile.items.length > 0;

  if (tile.isScripture) {
    return (
      <div
        className="w-full relative overflow-hidden rounded-2xl h-[82px] lg:h-[80px]"
        style={{ border: '1px solid rgba(209,171,92,0.30)', boxShadow: '0 4px 20px rgba(209,171,92,0.12), 0 2px 8px rgba(0,0,0,0.3)' }}
      >
        <img src={tile.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(0.45) saturate(1.3)', objectPosition: tile.imgPos || 'center 30%' }} loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
        <div className="relative z-10 flex items-center justify-center h-full px-5 text-center">
          <div>
            <span className="font-serif font-black text-ndfm-gold text-[20px] tracking-wide block">{tile.label}</span>
            <span className="font-sans text-[10px] text-white/30 tracking-[2px] uppercase block mt-0.5">{tile.subtitle}</span>
          </div>
        </div>
      </div>
    );
  }

  const handleClick = () => {
    if (hasItems) { onOpenModal(tile); return; }
    onNavigate(tile.href);
  };

  return (
    <button
      onClick={handleClick}
      className="w-full relative overflow-hidden rounded-2xl h-[82px] lg:h-[80px] active:scale-[0.98]"
      style={{
        WebkitTapHighlightColor: 'transparent',
        transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)',
        border: '1px solid rgba(209,171,92,0.30)',
        boxShadow: '0 4px 20px rgba(209,171,92,0.12), 0 2px 8px rgba(0,0,0,0.3)',
      }}
    >
      <img src={tile.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: `brightness(${tile.imgBrightness || 0.50}) saturate(1.3)`, objectPosition: tile.imgPos || 'center 30%' }} loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent" />
      <div className="relative z-10 flex items-center justify-center h-full px-5">
        <span className="font-sans font-bold text-white text-[17px] tracking-wide">{tile.label}</span>
        <ChevronRight size={16} className="text-ndfm-gold/30 shrink-0 absolute right-5" />
      </div>
    </button>
  );
}

export default function HomeNavigationTiles() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [modalTile, setModalTile] = useState(null);

  const userRole = user?.role || "user";

  const handleNavigate = (href) => {
    nativeHaptics.impact('Light');
    setModalTile(null);
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  const handleOpenModal = (tile) => {
    nativeHaptics.impact('Light');
    setModalTile(tile);
  };



  const visibleTiles = HOME_TILES
    .filter(tile => !tile.leaderOnly || LEADER_ROLES.includes(userRole))
    .map(tile => {
      if (tile.items) {
        return { ...tile, items: tile.items.filter(item => !item.leaderOnly || LEADER_ROLES.includes(userRole)) };
      }
      return tile;
    });

  const modalItems = modalTile?.items?.map(sub => ({
    label: sub.label,
    href: sub.href,
    ...(sub.image ? { image: sub.image } : {}),
  })) || null;

  return (
    <section className="pt-4 px-3 lg:px-20 max-w-[1200px] mx-auto" style={{ paddingBottom: 0, marginBottom: 0 }}>
      <div className="space-y-1.5">
        {visibleTiles.map(tile => (
          <TileItem
            key={tile.label}
            tile={tile}
            onOpenModal={handleOpenModal}
            onNavigate={handleNavigate}
          />
        ))}
      </div>

      <NavModal
        isOpen={!!modalTile}
        onClose={() => setModalTile(null)}
        label={modalTile?.label || ""}
        items={modalItems}
        heroImage={modalTile?.image}
        heroImagePos={modalTile?.imgPos}
      />


    </section>
  );
}