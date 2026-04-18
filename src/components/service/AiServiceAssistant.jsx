import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Music, Lightbulb, Monitor, ClipboardList, Loader2, Plus, ChevronDown } from "lucide-react";

export default function AiServiceAssistant({ form, onApplySongs, onApplyRunOfShow }) {
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState({ songs: true, lighting: true, backgrounds: false, runshow: false });

  const generate = async () => {
    setLoading(true);
    const res = await base44.functions.invoke("aiServiceSuggestions", {
      sermon_title: form.sermon_title || "",
      sermon_series: form.sermon_series || "",
      main_scripture: form.main_scripture || "",
      theme: form.sermon_title || form.sermon_notes || "",
    });
    setSuggestions(res.data);
    setLoading(false);
  };

  const toggle = (key) => setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  if (!suggestions && !loading) {
    return (
      <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border border-purple-500/20 rounded-2xl p-5 text-center">
        <Sparkles size={24} className="text-purple-400 mx-auto mb-2" />
        <h4 className="font-sans text-[13px] font-bold text-white mb-1">Asistente IA de Servicio</h4>
        <p className="font-sans text-[10px] text-white/40 mb-4">Genera sugerencias de canciones, iluminación, fondos y orden del servicio basadas en el tema del mensaje.</p>
        <button onClick={generate} disabled={!form.sermon_title && !form.main_scripture}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-sans font-bold text-[11px] px-5 py-2.5 rounded-full shadow-lg hover:brightness-110 transition-all disabled:opacity-40">
          <Sparkles size={14} /> Generar Sugerencias
        </button>
        {!form.sermon_title && !form.main_scripture && (
          <p className="font-sans text-[9px] text-white/25 mt-2">Primero ingresa un título de mensaje o escritura en la pestaña "Mensaje"</p>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border border-purple-500/20 rounded-2xl p-8 text-center">
        <Loader2 size={24} className="text-purple-400 animate-spin mx-auto mb-3" />
        <p className="font-sans text-[12px] text-white/50">Generando sugerencias creativas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Songs */}
      {suggestions.songs?.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-xl overflow-hidden">
          <button onClick={() => toggle("songs")} className="w-full flex items-center justify-between p-3">
            <span className="font-sans text-[11px] font-bold text-ndfm-gold flex items-center gap-1.5"><Music size={13} /> Canciones Sugeridas</span>
            <ChevronDown size={14} className={`text-white/30 transition-transform ${expanded.songs ? "rotate-180" : ""}`} />
          </button>
          {expanded.songs && (
            <div className="px-3 pb-3 space-y-1.5">
              {suggestions.songs.map((s, i) => (
                <div key={i} className="bg-white/3 rounded-lg p-2.5 flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[12px] font-bold text-white truncate">{s.title}</p>
                    <p className="font-sans text-[9px] text-white/30">{s.artist} · {s.key} · {s.reason}</p>
                  </div>
                </div>
              ))}
              <button onClick={() => onApplySongs(suggestions.songs.map(s => ({ title: s.title, key: s.key || "", bpm: "" })))}
                className="w-full mt-2 py-2 bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-lg text-ndfm-gold font-sans text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-ndfm-gold/20 transition-colors">
                <Plus size={11} /> Aplicar Todas al Servicio
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lighting */}
      {suggestions.lighting && (
        <div className="bg-ndfm-surface border border-white/8 rounded-xl overflow-hidden">
          <button onClick={() => toggle("lighting")} className="w-full flex items-center justify-between p-3">
            <span className="font-sans text-[11px] font-bold text-ndfm-gold flex items-center gap-1.5"><Lightbulb size={13} /> Iluminación</span>
            <ChevronDown size={14} className={`text-white/30 transition-transform ${expanded.lighting ? "rotate-180" : ""}`} />
          </button>
          {expanded.lighting && (
            <div className="px-3 pb-3 space-y-2">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Adoración", color: suggestions.lighting.worship_color },
                  { label: "Mensaje", color: suggestions.lighting.sermon_color },
                  { label: "Altar", color: suggestions.lighting.altar_color },
                ].map(l => (
                  <div key={l.label} className="bg-white/3 rounded-lg p-2 text-center">
                    <div className="w-8 h-8 rounded-full mx-auto mb-1" style={{ backgroundColor: l.color || "#555" }} />
                    <p className="font-sans text-[9px] text-white/40">{l.label}</p>
                    <p className="font-sans text-[8px] text-white/20">{l.color}</p>
                  </div>
                ))}
              </div>
              {suggestions.lighting.notes && <p className="font-sans text-[10px] text-white/40 bg-white/3 rounded-lg p-2">{suggestions.lighting.notes}</p>}
            </div>
          )}
        </div>
      )}

      {/* Backgrounds */}
      {suggestions.backgrounds?.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-xl overflow-hidden">
          <button onClick={() => toggle("backgrounds")} className="w-full flex items-center justify-between p-3">
            <span className="font-sans text-[11px] font-bold text-ndfm-gold flex items-center gap-1.5"><Monitor size={13} /> Fondos</span>
            <ChevronDown size={14} className={`text-white/30 transition-transform ${expanded.backgrounds ? "rotate-180" : ""}`} />
          </button>
          {expanded.backgrounds && (
            <div className="px-3 pb-3 space-y-1.5">
              {suggestions.backgrounds.map((b, i) => (
                <div key={i} className="bg-white/3 rounded-lg p-2.5">
                  <p className="font-sans text-[10px] font-bold text-white">{b.moment} <span className="text-white/25">({b.style})</span></p>
                  <p className="font-sans text-[9px] text-white/40">{b.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Run of Show */}
      {suggestions.run_of_show_suggestion?.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-xl overflow-hidden">
          <button onClick={() => toggle("runshow")} className="w-full flex items-center justify-between p-3">
            <span className="font-sans text-[11px] font-bold text-ndfm-gold flex items-center gap-1.5"><ClipboardList size={13} /> Orden del Servicio</span>
            <ChevronDown size={14} className={`text-white/30 transition-transform ${expanded.runshow ? "rotate-180" : ""}`} />
          </button>
          {expanded.runshow && (
            <div className="px-3 pb-3 space-y-1.5">
              {suggestions.run_of_show_suggestion.map((r, i) => (
                <div key={i} className="bg-white/3 rounded-lg p-2.5 flex items-center gap-2">
                  <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-1.5 py-0.5 rounded">{r.duration_min}m</span>
                  <div className="flex-1">
                    <p className="font-sans text-[11px] font-bold text-white">{r.item}</p>
                    {r.notes && <p className="font-sans text-[9px] text-white/30">{r.notes}</p>}
                  </div>
                </div>
              ))}
              <button onClick={() => onApplyRunOfShow(suggestions.run_of_show_suggestion.map(r => ({ time: "", item: r.item, responsible: "", notes: r.notes || "", duration_min: r.duration_min || 0 })))}
                className="w-full mt-2 py-2 bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-lg text-ndfm-gold font-sans text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-ndfm-gold/20 transition-colors">
                <Plus size={11} /> Aplicar Orden Sugerido
              </button>
            </div>
          )}
        </div>
      )}

      {suggestions.creative_notes && (
        <div className="bg-white/3 border border-white/6 rounded-xl p-3">
          <p className="font-sans text-[9px] font-bold text-white/30 uppercase mb-1">Notas Creativas</p>
          <p className="font-sans text-[11px] text-white/50 leading-relaxed">{suggestions.creative_notes}</p>
        </div>
      )}

      <button onClick={generate} className="w-full py-2 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 font-sans text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-purple-500/20 transition-colors">
        <Sparkles size={11} /> Regenerar
      </button>
    </div>
  );
}