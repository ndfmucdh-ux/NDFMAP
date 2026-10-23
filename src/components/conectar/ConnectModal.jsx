import { X } from 'lucide-react';
import useTx from './useTx';
import ModalPortal from '@/components/shared/ModalPortal';

/** Calm bottom-sheet (mobile) / centered dialog (desktop). */
export default function ConnectModal({ title, onClose, children, wide }) {
  const tx = useTx();
  return (
    <ModalPortal>
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/55 backdrop-blur-sm md:items-center md:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}
        className={`calm-dialog max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-calm-line bg-calm-paper font-body text-calm-ink md:rounded-3xl ${wide ? 'max-w-2xl' : 'max-w-lg'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-calm-line bg-calm-paper px-6 py-4">
          <h2 className="font-display text-2xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label={tx('Cerrar', 'Close')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-ink hover:bg-calm-line"><X size={17} /></button>
        </div>
        <div className="px-6 py-5" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>{children}</div>
      </div>
    </div>
    </ModalPortal>
  );
}