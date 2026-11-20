import { useState } from "react";
import { Sparkles, Loader2, X } from "lucide-react";
import InsightCard from "./InsightCard";
import useAiInsights from "@/hooks/useAiInsights";
import { useAuth } from "@/lib/AuthContext";
import useSmoothDrag from "@/hooks/useSmoothDrag";

/**
 * Drop-in floating button for any page. When tapped, generates
 * AI insights contextual to what the user is doing on that page.
 * 
 * Usage: <InsightTriggerButton contextType="bible_reading" contextData="Salmos 23" />
 */
export default function InsightTriggerButton({ contextType, contextData }) {
  const { user } = useAuth();
  const { insights, loading, triggerInsights, markSeen, toggleSave } = useAiInsights(user?.email);
  const [open, setOpen] = useState(false);
  const { ref, pos, handlers, wasDragged } = useSmoothDrag("ndfm_ai_btn_pos", { side: "right", bottom: 196 });

  if (!user) return null;

  const handleTap = async () => {
    if (!open) {
      setOpen(true);
      if (insights.length === 0) {
        await triggerInsights(contextType, contextData);
      }
    } else {
      setOpen(false);
    }
  };

  return (
    <>
      {/* Floating button — sits directly above the Give FAB (which is above ChatWidget) */}
      <button
        ref={ref}
        {...handlers}
        onClick={() => { if (!wasDragged()) handleTap(); }}
        style={{ touchAction: "none", bottom: `calc(env(safe-area-inset-bottom) + ${pos.bottom}px)`, [pos.side]: 12 }}
        onDragStart={(e) => e.preventDefault()}
        className="fixed z-[91] touch-none select-none cursor-grab active:cursor-grabbing w-14 h-14 rounded-full overflow-hidden flex items-center justify-center shadow-[0_4px_20px_rgba(209,171,92,0.4)] bg-black border border-ndfm-gold/30"
        aria-label="Sugerencias IA"
      >
        {loading ? (
          <Loader2 size={20} className="text-ndfm-gold animate-spin" />
        ) : (
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg" alt="AI Insights" draggable={false} className="w-full h-full object-cover pointer-events-none" />
        )}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed z-[99] w-[calc(100vw-32px)] max-w-[360px]" style={{ bottom: `calc(env(safe-area-inset-bottom) + ${pos.bottom + 68}px)`, [pos.side]: 12 }}>
          <div className="bg-[rgba(15,13,11,0.97)] backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-ndfm-gold" />
                <span className="font-sans text-[11px] font-bold text-ndfm-gold tracking-wider">PARA TI AHORA</span>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 text-white/30 hover:text-white">
                <X size={16} />
              </button>
            </div>

            {loading && insights.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-6">
                <Loader2 size={24} className="text-ndfm-gold animate-spin" />
                <p className="font-sans text-[11px] text-white/40">Analizando tu actividad...</p>
              </div>
            ) : insights.length === 0 ? (
              <p className="font-sans text-[12px] text-white/40 text-center py-4">No hay sugerencias aún. ¡Sigue explorando!</p>
            ) : (
              <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                {insights.slice(0, 3).map((insight) => (
                  <InsightCard
                    key={insight.id}
                    insight={insight}
                    onDismiss={markSeen}
                    onToggleSave={toggleSave}
                  />
                ))}
              </div>
            )}

            {!loading && (
              <button
                onClick={() => triggerInsights(contextType, contextData)}
                className="w-full mt-3 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/5 border border-white/8 hover:border-ndfm-gold/30 text-white/40 hover:text-ndfm-gold font-sans text-[10px] font-bold transition-all"
              >
                <Sparkles size={10} /> Generar Nuevas
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}