import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { nativeHaptics } from "@/lib/native";

export default function SelectionSheet({ label, value, onChange, options = [], placeholder = "Seleccionar", className = "" }) {
  const [open, setOpen] = useState(false);
  const selected = useMemo(() => options.find(opt => opt.value === value), [options, value]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  const handleSelect = (option) => {
    nativeHaptics.impact("Light");
    onChange(option.value);
    setOpen(false);
  };

  return (
    <div className={className}>
      {label && <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none active:scale-[0.98] transition-all"
      >
        <span className={selected ? "text-white" : "text-white/35"}>{selected?.label || placeholder}</span>
        <ChevronDown size={16} className="text-white/35" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[260] bg-black/65 backdrop-blur-sm lg:flex lg:items-center lg:justify-center" onClick={() => setOpen(false)}>
          <div
            onClick={e => e.stopPropagation()}
            className="fixed bottom-0 left-0 right-0 bg-[#1C1916] border-t border-ndfm-gold/20 rounded-t-[2rem] max-h-[75vh] overflow-hidden shadow-[0_-24px_80px_rgba(0,0,0,0.65)] lg:static lg:w-full lg:max-w-sm lg:rounded-3xl lg:border lg:border-ndfm-gold/20"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/8">
              <div>
                <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 lg:hidden" />
                <h3 className="font-serif font-bold text-white text-[18px]">{label || placeholder}</h3>
              </div>
              <button onClick={() => setOpen(false)} className="w-9 h-9 rounded-full bg-white/5 text-white/55 flex items-center justify-center active:scale-95">
                <X size={16} />
              </button>
            </div>
            <div className="overflow-y-auto p-3 max-h-[55vh]" style={{ WebkitOverflowScrolling: "touch" }}>
              {options.map(option => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={`w-full flex items-center justify-between gap-3 p-4 rounded-2xl text-left mb-1 active:scale-[0.98] transition-all ${
                    option.value === value ? "bg-ndfm-gold/12 border border-ndfm-gold/25" : "bg-white/[0.035] border border-white/[0.055]"
                  }`}
                >
                  <span className={`font-sans text-[14px] ${option.value === value ? "text-ndfm-gold font-bold" : "text-white/75"}`}>{option.label}</span>
                  {option.value === value && <Check size={17} className="text-ndfm-gold" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}