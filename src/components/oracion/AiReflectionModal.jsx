import { Send, Wand2 } from "lucide-react";

export default function AiReflectionModal({ aiReflection, onClose, onRegenerate, onSend }) {
  if (!aiReflection) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-purple-500/30 rounded-3xl p-8 max-w-[500px] w-full shadow-[0_20px_60px_rgba(168,85,247,0.15)]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif font-bold text-white text-[20px] flex items-center gap-2"><Wand2 size={20} className="text-purple-400"/> Reflexión Generada por IA</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white">✕</button>
        </div>

        <div className="bg-black/30 rounded-2xl p-5 border border-white/5 mb-4">
          <p className="font-sans text-[11px] text-white/40 uppercase tracking-wider mb-2">Petición Original</p>
          <p className="font-serif text-white/70 text-[14px] italic">"{aiReflection.peticionTexto?.substring(0, 100)}..."</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-2xl p-5">
            <p className="font-sans text-[10px] text-ndfm-gold font-bold uppercase tracking-wider mb-2">📖 Versículo de Aliento</p>
            <p className="font-serif text-white text-[16px] italic leading-relaxed">{aiReflection.versiculo}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <p className="font-sans text-[10px] text-white/50 font-bold uppercase tracking-wider mb-2">💬 Reflexión Pastoral</p>
            <p className="font-serif text-white/90 text-[15px] leading-relaxed">{aiReflection.reflexion}</p>
          </div>
          <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-5">
            <p className="font-sans text-[10px] text-purple-300 font-bold uppercase tracking-wider mb-2">🙏 Oración de Intercesión</p>
            <p className="font-serif text-white/80 text-[14px] italic leading-relaxed">{aiReflection.oracion}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onRegenerate} className="flex-1 py-3 rounded-xl border border-purple-500/30 text-purple-300 font-sans font-bold text-[12px] hover:bg-purple-500/20 transition-colors">
            Regenerar
          </button>
          <button onClick={onSend} className="flex-1 py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] hover:bg-ndfm-gold-light transition-colors shadow-gold flex items-center justify-center gap-2">
            <Send size={14}/> Enviar al Usuario
          </button>
        </div>
      </div>
    </div>
  );
}