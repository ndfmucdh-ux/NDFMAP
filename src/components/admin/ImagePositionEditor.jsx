import { MoveHorizontal, MoveVertical, ZoomIn } from "lucide-react";

export default function ImagePositionEditor({ imageUrl, posX = 50, posY = 30, scale = 100, onChange }) {
  if (!imageUrl) return null;

  return (
    <div className="space-y-3">
      <label className="block font-sans text-[10px] text-white/50 uppercase tracking-wider">Ajustar Posición de Imagen</label>
      <div className="relative w-full h-[160px] rounded-xl overflow-hidden border border-white/10">
        <img
          src={imageUrl}
          alt="preview"
          className="w-full h-full object-cover transition-all duration-200"
          style={{
            objectPosition: `${posX}% ${posY}%`,
            transform: `scale(${scale / 100})`,
            transformOrigin: `${posX}% ${posY}%`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
        <div className="absolute bottom-2 left-2 font-sans text-[9px] text-white/50 bg-black/50 px-2 py-0.5 rounded">
          X:{posX}% Y:{posY}% Zoom:{scale}%
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <MoveHorizontal size={14} className="text-ndfm-gold shrink-0" />
          <span className="font-sans text-[10px] text-white/40 w-20 shrink-0">Horizontal</span>
          <input
            type="range" min={0} max={100} step={1} value={posX}
            onChange={e => onChange({ posX: Number(e.target.value), posY, scale })}
            className="flex-1 accent-[#D1AB5C] h-1.5 rounded-full appearance-none bg-white/10 cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-3">
          <MoveVertical size={14} className="text-ndfm-gold shrink-0" />
          <span className="font-sans text-[10px] text-white/40 w-20 shrink-0">Vertical</span>
          <input
            type="range" min={0} max={100} step={1} value={posY}
            onChange={e => onChange({ posX, posY: Number(e.target.value), scale })}
            className="flex-1 accent-[#D1AB5C] h-1.5 rounded-full appearance-none bg-white/10 cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-3">
          <ZoomIn size={14} className="text-ndfm-gold shrink-0" />
          <span className="font-sans text-[10px] text-white/40 w-20 shrink-0">Zoom</span>
          <input
            type="range" min={100} max={200} step={5} value={scale}
            onChange={e => onChange({ posX, posY, scale: Number(e.target.value) })}
            className="flex-1 accent-[#D1AB5C] h-1.5 rounded-full appearance-none bg-white/10 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}