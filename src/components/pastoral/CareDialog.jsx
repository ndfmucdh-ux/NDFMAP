import { useRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle } from '@/components/ui/dialog';
import '@/components/pastoral/care-surfaces.css';

export default function CareDialog({ title, onClose, children }) {
  const returnFocus = useRef(document.activeElement);
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogPortal>
    <DialogOverlay className="z-[200] backdrop-blur-sm" />
    <DialogPrimitive.Content aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true }); }} className="care-surface fixed left-1/2 top-1/2 z-[201] flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-calm-line bg-calm-paper font-body text-calm-ink shadow-2xl">
      <DialogTitle className="sr-only">{title}</DialogTitle>{children}
    </DialogPrimitive.Content>
  </DialogPortal></Dialog>;
}