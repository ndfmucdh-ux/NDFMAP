import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import ModalPortal from '@/components/shared/ModalPortal';
import useTx from '@/components/conectar/useTx';
import { FRAME, baseScale, renderCrop } from './cropImage';
import useCropGestures from './useCropGestures';
import CropControls from './CropControls';

const START = { x: 0, y: 0, zoom: 1, rotation: 0 };

/** Lets the user move, pinch/zoom and rotate a photo inside a circle before saving it. */
export default function AvatarCropper({ file, onCancel, onSave, saving }) {
  const tx = useTx();
  const [src, setSrc] = useState('');
  const [crop, setCrop] = useState(START);
  const img = useRef(null);
  const [ready, setReady] = useState(false);
  const gestures = useCropGestures(setCrop);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const scale = ready ? baseScale(img.current, crop.rotation) * crop.zoom : 0;
  const save = async () => onSave(await renderCrop(img.current, crop));

  return (
    <ModalPortal>
      <div className="calm-dialog fixed inset-0 z-[200] flex items-end justify-center bg-black/70 sm:items-center" onClick={onCancel}>
        <div className="w-full max-w-md rounded-t-3xl bg-calm-paper p-6 sm:rounded-3xl" onClick={e => e.stopPropagation()}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl text-calm-ink">{tx('Ajustar foto', 'Adjust photo')}</h2>
            <button onClick={onCancel} aria-label={tx('Cerrar', 'Close')} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:text-calm-ink"><X size={18} /></button>
          </div>
          <div {...gestures} className="relative mx-auto touch-none select-none overflow-hidden rounded-2xl bg-calm-ink cursor-grab active:cursor-grabbing" style={{ width: FRAME, height: FRAME }}>
            {src && <img ref={img} src={src} alt="" draggable={false} onLoad={() => setReady(true)}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
              style={{ transform: `translate(-50%, -50%) translate(${crop.x}px, ${crop.y}px) rotate(${crop.rotation}deg) scale(${scale})`, visibility: ready ? 'visible' : 'hidden' }} />}
            <div className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.5)' }} />
          </div>
          <p className="mt-3 text-center font-body text-xs text-calm-muted">{tx('Arrastra para mover · pellizca o usa la rueda para acercar', 'Drag to move · pinch or scroll to zoom')}</p>
          <CropControls crop={crop} setCrop={setCrop} onReset={() => setCrop(START)} />
          <div className="mt-6 flex gap-3">
            <button onClick={onCancel} className="min-h-11 flex-1 rounded-full border border-calm-line font-body text-sm font-semibold text-calm-ink">{tx('Cancelar', 'Cancel')}</button>
            <button onClick={save} disabled={!ready || saving} className="min-h-11 flex-1 rounded-full bg-calm-sage font-body text-sm font-semibold text-calm-paper disabled:opacity-50">
              {saving ? tx('Guardando…', 'Saving…') : tx('Guardar foto', 'Save photo')}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}