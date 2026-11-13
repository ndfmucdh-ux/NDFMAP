import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCw, ZoomIn, ZoomOut, RefreshCcw } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import useTx from '@/components/conectar/useTx';
import { clampZoom, MIN_ZOOM, MAX_ZOOM } from './useCropGestures';

const STEP = 12;
const btn = 'flex h-11 w-11 items-center justify-center rounded-full border border-calm-line bg-calm-bg text-calm-ink hover:border-calm-sage hover:text-calm-sage';

export default function CropControls({ crop, setCrop, onReset }) {
  const tx = useTx();
  const move = (dx, dy) => setCrop(c => ({ ...c, x: c.x + dx, y: c.y + dy }));
  const zoomBy = f => setCrop(c => ({ ...c, zoom: clampZoom(c.zoom * f) }));

  return (
    <div className="mt-5 space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => zoomBy(0.85)} className={btn} aria-label={tx('Alejar', 'Zoom out')}><ZoomOut size={16} /></button>
        <Slider value={[crop.zoom]} min={MIN_ZOOM} max={MAX_ZOOM} step={0.01} onValueChange={([zoom]) => setCrop(c => ({ ...c, zoom }))} aria-label={tx('Zoom', 'Zoom')} className="flex-1" />
        <button type="button" onClick={() => zoomBy(1.15)} className={btn} aria-label={tx('Acercar', 'Zoom in')}><ZoomIn size={16} /></button>
      </div>
      <div className="flex items-center justify-center gap-6">
        <div className="grid grid-cols-3 gap-1">
          <span />
          <button type="button" onClick={() => move(0, -STEP)} className={btn} aria-label={tx('Mover arriba', 'Move up')}><ArrowUp size={16} /></button>
          <span />
          <button type="button" onClick={() => move(-STEP, 0)} className={btn} aria-label={tx('Mover a la izquierda', 'Move left')}><ArrowLeft size={16} /></button>
          <button type="button" onClick={onReset} className={btn} aria-label={tx('Restablecer', 'Reset')}><RefreshCcw size={15} /></button>
          <button type="button" onClick={() => move(STEP, 0)} className={btn} aria-label={tx('Mover a la derecha', 'Move right')}><ArrowRight size={16} /></button>
          <span />
          <button type="button" onClick={() => move(0, STEP)} className={btn} aria-label={tx('Mover abajo', 'Move down')}><ArrowDown size={16} /></button>
          <span />
        </div>
        <button type="button" onClick={() => setCrop(c => ({ ...c, rotation: (c.rotation + 90) % 360 }))} className={`${btn} gap-1 px-4 w-auto font-body text-xs font-semibold`}>
          <RotateCw size={16} /> {tx('Girar', 'Rotate')}
        </button>
      </div>
    </div>
  );
}