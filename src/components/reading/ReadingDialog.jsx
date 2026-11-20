import { useRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle } from '@/components/ui/dialog';

export default function ReadingDialog({ title, onClose, children, className = '' }) {
  const returnFocus = useRef(document.activeElement);
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogPortal>
      <DialogOverlay className="z-[100] backdrop-blur-sm" />
      <DialogPrimitive.Content aria-describedby={undefined}
        onFocusOutside={event => event.preventDefault()}
        onCloseAutoFocus={event => { event.preventDefault(); if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true }); }}
        className={`calm-dialog fixed left-1/2 top-1/2 z-[110] flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-calm-line bg-calm-bg font-body text-calm-ink shadow-2xl motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-reduce:animate-none ${className}`}>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  </Dialog>;
}