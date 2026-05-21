import { useState, useEffect, useRef } from "react";
import { Check, ChevronDown } from "lucide-react";
import { nativeHaptics } from "@/lib/native";

/**
 * Mobile-friendly Action Sheet select replacement.
 * Falls back to a styled inline dropdown on desktop.
 *
 * Props:
 *   value, onChange(value), options: [{value, label, icon?}],
 *   placeholder, label, disabled, className
 */
export default function MobileActionSheet({ value, onChange, options = [], placeholder = "Seleccionar", label, disabled, className = "" }) {
  const [open, setOpen] = useState(false);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;
  const backdropRef = useRef(null);

  // Lock body scroll when open on mobile
  useEffect(() => {
    if (!open || !isMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open, isMobile]);

  const selected = options.find(o => o.value === value);

  const handleSelect = (opt) => {
    nativeHaptics.impact("Light");
    onChange(opt.value);
    setOpen(false);
  };

  const triggerEl = (
    <button
      type="button"
      onClick={() => !disabled && setOpen(true)}
      disabled={disabled}
      className={`w-full flex items-center justify-between gap-2 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-left transition-colors focus:border-ndfm-gold ${disabled ? "opacity-50 cursor-not-allowed" : "active:bg-white/[0.04]"} ${className}`}
    >
      <span className={`font-sans text-[14px] truncate ${selected ? "text-white" : "text-white/35"}`}>
        {selected?.label || placeholder}
      </span>
      <ChevronDown size={16} className="text-white/30 shrink-0" />
    </button>
  );

  if (!open) {
    return (
      <div>
        {label && <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">{label}</label>}
        {triggerEl}
      </div>
    );
  }

  // ── Mobile: iOS-style bottom action sheet ──
  if (isMobile) {
    return (
      <>
        {label && <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">{label}</label>}
        {triggerEl}

        <div ref={backdropRef} className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-[#1C1916] border-t border-white/10 rounded-t-3xl max-h-[70vh] flex flex-col"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            onClick={e => e.stopPropagation()}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-[5px] rounded-full bg-white/20" />
            </div>

            {/* Title */}
            {label && (
              <p className="font-sans text-[13px] font-bold text-white/70 text-center pb-3 border-b border-white/[0.06]">
                {label}
              </p>
            )}

            {/* Options */}
            <div className="flex-1 overflow-y-auto py-2 px-2" style={{ WebkitOverflowScrolling: "touch" }}>
              {options.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => handleSelect(opt)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl mb-1 transition-colors active:scale-[0.98] ${
                    opt.value === value ? "bg-ndfm-gold/10 border border-ndfm-gold/20" : "bg-white/[0.02] border border-transparent hover:bg-white/[0.04]"
                  }`}
                >
                  {opt.icon && <span className="text-[18px]">{opt.icon}</span>}
                  <span className={`font-sans text-[14px] flex-1 text-left ${opt.value === value ? "text-ndfm-gold font-bold" : "text-white/70"}`}>
                    {opt.label}
                  </span>
                  {opt.value === value && <Check size={16} className="text-ndfm-gold shrink-0" />}
                </button>
              ))}
            </div>

            {/* Cancel */}
            <div className="px-3 pb-3 pt-1">
              <button
                onClick={() => setOpen(false)}
                className="w-full bg-white/[0.05] border border-white/[0.08] text-white/60 font-sans font-bold text-[14px] py-3.5 rounded-2xl active:scale-[0.97] transition-transform"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── Desktop: dropdown overlay ──
  return (
    <div className="relative">
      {label && <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">{label}</label>}
      {triggerEl}
      <div className="fixed inset-0 z-[200]" onClick={() => setOpen(false)}>
        <div className="absolute z-[201] bg-[#1C1916] border border-white/15 rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.6)] py-2 w-64 max-h-64 overflow-y-auto"
          style={{ top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}
          onClick={e => e.stopPropagation()}
        >
          {options.map(opt => (
            <button
              key={opt.value}
              onClick={() => handleSelect(opt)}
              className={`w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors ${
                opt.value === value ? "bg-ndfm-gold/10 text-ndfm-gold" : "text-white/70 hover:bg-white/[0.04]"
              }`}
            >
              {opt.icon && <span className="text-[16px]">{opt.icon}</span>}
              <span className="font-sans text-[13px] flex-1">{opt.label}</span>
              {opt.value === value && <Check size={14} className="text-ndfm-gold" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}