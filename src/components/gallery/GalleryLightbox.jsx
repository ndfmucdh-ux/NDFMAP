import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Share2 } from "lucide-react";
import ModalPortal from "@/components/shared/ModalPortal";

// The lightbox is always a dark viewing room: text and controls use the on-image tokens.
const ctrl = "rounded-full bg-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.24)] transition-colors";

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
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))] z-10" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <span className="font-sans text-[12px] text-on-image opacity-70">{currentIdx + 1} / {items.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <button aria-label="Compartir" onClick={() => {
            if (navigator.share) navigator.share({ title: current.title, url: current.image_url });
          }} className={`p-2.5 ${ctrl}`}>
            <Share2 size={16} className="text-on-image" />
          </button>
          <button aria-label="Cerrar" onClick={onClose} className={`p-2.5 ${ctrl}`}>
            <X size={16} className="text-on-image" />
          </button>
        </div>
      </div>

      {/* Nav arrows */}
      {hasPrev && (
        <button
          aria-label="Anterior"
          onClick={e => { e.stopPropagation(); setCurrentIdx(i => i - 1); }}
          className={`absolute left-3 top-1/2 -translate-y-1/2 z-10 p-3 backdrop-blur-sm ${ctrl}`}
        >
          <ChevronLeft size={24} className="text-on-image" />
        </button>
      )}
      {hasNext && (
        <button
          aria-label="Siguiente"
          onClick={e => { e.stopPropagation(); setCurrentIdx(i => i + 1); }}
          className={`absolute right-3 top-1/2 -translate-y-1/2 z-10 p-3 backdrop-blur-sm ${ctrl}`}
        >
          <ChevronRight size={24} className="text-on-image" />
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
            playsInline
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
      <div className="absolute bottom-6 left-0 right-0 text-center px-4 pb-[env(safe-area-inset-bottom)]" onClick={e => e.stopPropagation()}>
        {current.title && <h3 className="font-serif font-bold text-on-image text-[18px] mb-1">{current.title}</h3>}
        {current.category && (
          <span className="inline-block bg-[rgba(255,255,255,0.15)] text-on-image font-sans font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
            {current.category}
          </span>
        )}
      </div>
    </div>
    </ModalPortal>
  );
}