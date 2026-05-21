import { Folder, Image as ImageIcon } from "lucide-react";

export default function AlbumCard({ name, photos, onClick, index }) {
  const cover = photos[0]?.image_url;
  const secondCover = photos[1]?.image_url;
  const count = photos.length;
  const videoCount = photos.filter(p => p.media_type === "video").length;

  return (
    <button
      onClick={onClick}
      className="relative group cursor-pointer rounded-[1.5rem] overflow-hidden aspect-[4/3] flex flex-col justify-end text-left active:scale-[0.97] transition-transform w-full"
      style={{
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)",
        animationDelay: `${index * 60}ms`,
      }}
    >
      {/* Stacked covers effect */}
      {secondCover && (
        <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-[1.5rem] overflow-hidden opacity-40">
          <img src={secondCover} className="w-full h-full object-cover" alt="" loading="lazy" />
        </div>
      )}
      <div className="absolute inset-0">
        {cover ? (
          <img
            src={cover}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            alt={name}
            loading="lazy"
            style={{ objectPosition: 'center 30%' }}
          />
        ) : (
          <div className="w-full h-full bg-ndfm-surface flex items-center justify-center">
            <ImageIcon size={32} className="text-white/10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5 group-hover:from-black/75 transition-colors" />
      </div>

      <div className="relative z-10 p-5">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-6 h-6 rounded-lg bg-ndfm-gold/20 flex items-center justify-center">
            <Folder size={12} className="text-ndfm-gold" />
          </div>
          <span className="font-sans text-[10px] font-bold tracking-wider text-ndfm-gold/80 uppercase">
            {count} {videoCount > 0 ? `· ${videoCount} videos` : "fotos"}
          </span>
        </div>
        <h3 className="font-serif font-bold text-[20px] text-white leading-tight group-hover:text-ndfm-gold transition-colors">
          {name}
        </h3>
      </div>
    </button>
  );
}