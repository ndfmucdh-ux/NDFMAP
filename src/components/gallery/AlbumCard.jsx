import { Folder, Image as ImageIcon } from "lucide-react";

export default function AlbumCard({ name, photos, onClick, index }) {
  const cover = photos[0]?.image_url;
  const secondCover = photos[1]?.image_url;
  const count = photos.length;
  const videoCount = photos.filter(p => p.media_type === "video").length;

  return (
    <button
      onClick={onClick}
      className="relative group cursor-pointer rounded-[1.5rem] overflow-hidden aspect-[4/3] flex flex-col justify-end text-left active:scale-[0.97] transition-transform w-full border border-calm-line shadow-lg"
      style={{ animationDelay: `${index * 60}ms` }}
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
          <div className="w-full h-full bg-calm-paper flex items-center justify-center">
            <ImageIcon size={32} className="text-calm-muted" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5 group-hover:from-black/75 transition-colors" />
      </div>

      <div className="relative z-10 p-5">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-6 h-6 rounded-lg bg-black/40 flex items-center justify-center">
            <Folder size={12} className="text-on-image" />
          </div>
          <span className="font-sans text-[10px] font-bold tracking-wider text-on-image uppercase">
            {count} {videoCount > 0 ? `· ${videoCount} videos` : "fotos"}
          </span>
        </div>
        <h3 className="font-serif font-bold text-[20px] text-on-image leading-tight group-hover:underline">
          {name}
        </h3>
      </div>
    </button>
  );
}