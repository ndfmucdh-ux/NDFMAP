import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Play, Share2, Download } from "lucide-react";
import ModalPortal from "@/components/shared/ModalPortal";

export default function GalleryLightbox({ item, items, onClose }) {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (item && items) {
      const idx = items.findIndex(i => i.id === item.id);
      if (idx >= 0) setCurrentIdx(idx);
    }
  }, [item, items]);

  const handleKey = useCallback((e) => {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowLeft") setCurrentIdx(i => Math.max(0, i - 1));
    if (e.key === "ArrowRight") setCurrentIdx(i => Math.min((items?.length || 1) - 1, i + 1));
  }, [items, onClose]);

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  if (!item || !items) return null;

  const current = items[currentIdx] || item;
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < items.length - 1;

  return (
    <ModalPortal>
    <div className="fixed inset-0 z-[200] bg-black/95 flex flex-col items-center justify-center" onClick={onClose}>
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-4 z-10" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <span className="font-sans text-[12px] text-white/40">{currentIdx + 1} / {items.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => {
            if (navigator.share) navigator.share({ title: current.title, url: current.image_url });
          }} className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <Share2 size={16} className="text-white/70" />
          </button>
          <button onClick={onClose} className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <X size={16} className="text-white/70" />
          </button>
        </div>
      </div>

      {/* Nav arrows */}
      {hasPrev && (
        <button
          onClick={e => { e.stopPropagation(); setCurrentIdx(i => i - 1); }}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-black/40 hover:bg-black/60 transition-colors backdrop-blur-sm"
        >
          <ChevronLeft size={24} className="text-white/80" />
        </button>
      )}
      {hasNext && (
        <button
          onClick={e => { e.stopPropagation(); setCurrentIdx(i => i + 1); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-black/40 hover:bg-black/60 transition-colors backdrop-blur-sm"
        >
          <ChevronRight size={24} className="text-white/80" />
        </button>
      )}

      {/* Content */}
      <div className="max-w-5xl w-full max-h-[80vh] flex items-center justify-center px-4" onClick={e => e.stopPropagation()}>
        {current.media_type === "video" ? (
          <video
            key={current.id}
            src={current.image_url}
            controls
            autoPlay
            className="max-w-full max-h-[75vh] object-contain rounded-2xl"
          />
        ) : (
          <img
            key={current.id}
            src={current.image_url}
            alt={current.title || ""}
            className="max-w-full max-h-[75vh] object-contain rounded-2xl animate-[fadeIn_0.2s_ease-out]"
          />
        )}
      </div>

      {/* Caption */}
      <div className="absolute bottom-6 left-0 right-0 text-center px-4" onClick={e => e.stopPropagation()}>
        {current.title && <h3 className="font-serif font-bold text-white text-[18px] mb-1">{current.title}</h3>}
        {current.category && (
          <span className="inline-block bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
            {current.category}
          </span>
        )}
      </div>
    </div>
    </ModalPortal>
  );
}