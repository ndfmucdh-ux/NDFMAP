import { Play, CheckSquare } from "lucide-react";

export default function PhotoGrid({ photos, selectionMode, selectedIds, onToggle, onOpenLightbox }) {
  return (
    <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
      {photos.map((item, idx) => (
        <div
          key={item.id}
          className={`break-inside-avoid cursor-pointer rounded-xl group relative overflow-hidden transition-all active:scale-[0.97] ${
            selectionMode && selectedIds.has(item.id)
              ? "ring-2 ring-ndfm-gold shadow-[0_0_16px_rgba(209,171,92,0.3)]"
              : ""
          }`}
          style={{ border: "1px solid rgba(255,255,255,0.06)", animationDelay: `${idx * 30}ms` }}
          onClick={() => selectionMode ? onToggle(item.id) : onOpenLightbox(item)}
        >
          {selectionMode && (
            <div className={`absolute top-2 left-2 z-20 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
              selectedIds.has(item.id) ? "bg-ndfm-gold border-ndfm-gold text-ndfm-dark" : "bg-black/50 border-white/40"
            }`}>
              <CheckSquare size={12} />
            </div>
          )}

          {item.media_type === "video" ? (
            <div className="relative w-full">
              <video src={item.image_url} className="w-full h-auto max-h-[280px] object-cover group-hover:scale-105 transition-transform duration-500" muted playsInline />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/15">
                  <Play size={16} className="text-white ml-0.5" />
                </div>
              </div>
            </div>
          ) : (
            <img
              src={item.image_url}
              alt={item.title || ""}
              className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          )}

          {!selectionMode && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3">
              <p className="font-sans font-semibold text-white text-[12px] truncate">{item.title || "Captura"}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}