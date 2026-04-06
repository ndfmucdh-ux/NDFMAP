import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  return (
    <button
      onClick={() => window.location.href = '/'}
      className="inline-flex items-center gap-2 font-sans text-[13px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors duration-200 group"
    >
      <span className="w-8 h-8 rounded-full border border-[rgba(209,171,92,0.4)] flex items-center justify-center group-hover:bg-[rgba(209,171,92,0.1)] transition-all duration-200">
        <ArrowLeft size={14} />
      </span>
      Volver al Inicio
    </button>
  );
}