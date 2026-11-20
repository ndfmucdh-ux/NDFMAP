import { Folder, Image as ImageIcon, ChevronRight } from "lucide-react";
import { CARD, PHOTO, SHADE } from "@/components/home/veritasCard";

/** Album as a home-style photo card: black-and-white cover, gold border and glow. */
export default function AlbumCard({ name, photos, onClick, index }) {
  const cover = photos[0]?.image_url;
  const count = photos.length;
  const videoCount = photos.filter(p => p.media_type === "video").length;

  return (
    <button onClick={onClick} style={{ animationDelay: `${index * 60}ms` }}
      className={`${CARD} flex aspect-[4/3] w-full flex-col justify-end p-3 text-left active:scale-[0.98]`}>
      {cover ? (
        <img src={cover} alt="" loading="lazy" className={PHOTO} style={{ objectPosition: 'center 30%' }} />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center"><ImageIcon size={28} className="text-[#D9B972]" /></div>
      )}
      <div className={SHADE} />
      <div className="relative">
        <span className="flex items-center gap-1 font-body text-[10px] font-semibold uppercase tracking-wider text-[#D9B972]">
          <Folder size={11} /> {count} {videoCount > 0 ? `· ${videoCount} videos` : "fotos"}
        </span>
        <div className="flex items-end justify-between gap-2">
          <h3 className="font-display text-lg font-medium normal-case leading-tight tracking-normal text-[#FAF5EB] line-clamp-2">{name}</h3>
          <ChevronRight size={18} className="shrink-0 text-[#D9B972]" aria-hidden="true" />
        </div>
      </div>
    </button>
  );
}