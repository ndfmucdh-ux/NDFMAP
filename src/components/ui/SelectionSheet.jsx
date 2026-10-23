import { useId, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Dialog, DialogTrigger, DialogPortal, DialogOverlay, DialogTitle } from "@/components/ui/dialog";
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { nativeHaptics } from "@/lib/native";

export default function SelectionSheet({ label, value, onChange, options = [], placeholder = "Seleccionar", className = "", disabled = false, hideLabel = false, triggerClassName, id: idProp, ...triggerProps }) {
  const [open, setOpen] = useState(false);
  const generatedId = useId();
  const id = idProp || generatedId;
  const selected = options.find(option => option.value === value);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className={className}>
        {label && !hideLabel && <label htmlFor={id} className="block font-body text-xs text-calm-muted mb-2">{label}</label>}
        <DialogTrigger asChild>
          <button id={id} type="button" disabled={disabled} aria-label={label || placeholder} aria-haspopup="dialog" {...triggerProps} className={triggerClassName ? `min-h-11 flex items-center justify-between gap-2 text-left disabled:opacity-50 ${triggerClassName}` : "w-full min-h-11 flex items-center justify-between gap-3 px-4 py-3 bg-calm-paper border border-calm-line rounded-xl text-calm-ink font-body text-sm disabled:opacity-50"}>
            <span className="truncate">{selected?.label || placeholder}</span><ChevronDown size={16} className="shrink-0" />
          </button>
        </DialogTrigger>
      </div>
      <DialogPortal>
        <DialogOverlay className="z-[260]" onClick={e => e.stopPropagation()} />
        <DialogPrimitive.Content aria-describedby={undefined} onClick={e => e.stopPropagation()} className="fixed z-[261] bottom-0 inset-x-0 max-h-[80dvh] overflow-hidden rounded-t-3xl bg-calm-paper text-calm-ink border border-calm-line shadow-xl lg:bottom-auto lg:top-1/2 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-full lg:max-w-sm lg:rounded-3xl" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="flex items-center justify-between p-4 border-b border-calm-line">
            <DialogTitle className="font-heading text-lg">{label || placeholder}</DialogTitle>
            <DialogPrimitive.Close aria-label="Cerrar / Close" className="min-h-11 min-w-11 flex items-center justify-center rounded-full bg-calm-sand"><X size={18} /></DialogPrimitive.Close>
          </div>
          <div role="listbox" aria-label={label || placeholder} className="overflow-y-auto overscroll-contain p-3 max-h-[55dvh]">
            {options.length === 0 && <p className="px-4 py-6 text-center font-body text-sm text-calm-muted">Sin opciones / No options</p>}
            {options.map((option, index) => <div key={`${option.value}-${index}`} role="presentation">
              {option.group && option.group !== options[index - 1]?.group && <p role="presentation" className="px-4 py-2 font-body text-xs font-semibold text-calm-muted">{option.group}</p>}
              <button type="button" role="option" aria-selected={option.value === value} onClick={() => { nativeHaptics.impact('Light'); onChange(option.value); setOpen(false); }} className={`w-full min-h-11 flex items-center justify-between gap-3 p-4 rounded-xl text-left font-body text-sm ${option.value === value ? 'bg-calm-sand text-calm-sage font-semibold' : 'text-calm-ink hover:bg-calm-sand'}`}>
                <span>{option.label}</span>{option.value === value && <Check size={17} className="shrink-0" />}
              </button>
            </div>)}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}