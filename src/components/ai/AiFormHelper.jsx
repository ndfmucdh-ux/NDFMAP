import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, X, FileText, Lightbulb } from "lucide-react";

export default function AiFormHelper({ context, department, onSuggestion, buttonLabel }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [prompt, setPrompt] = useState("");

  const generateHelp = async () => {
    setLoading(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un asistente IA pastoral para el departamento "${department || "General"}" de la iglesia Nación de Fe Michigan (Awaken Apostolic Network). 
Contexto: ${context || "Ayudar con formularios y encuestas de la iglesia."}
Solicitud: ${prompt || "Genera sugerencias para mejorar la eficiencia."}

Responde en español con formato JSON:`,
      response_json_schema: {
        type: "object",
        properties: {
          suggestions: { type: "array", items: { type: "string" } },
          auto_report: { type: "string" },
          follow_up_actions: { type: "array", items: { type: "string" } }
        }
      }
    });
    setResult(res);
    setLoading(false);
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 px-4 py-2.5 rounded-xl font-sans text-[12px] font-bold hover:bg-purple-500/20 transition-all">
        <Sparkles size={14} /> {buttonLabel || "Ayuda IA"}
      </button>
    );
  }

  return (
    <div className="bg-purple-500/5 border border-purple-500/15 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-purple-400" />
          <h4 className="font-sans text-[12px] font-bold text-purple-300">Asistente IA — {department || "General"}</h4>
        </div>
        <button onClick={() => { setOpen(false); setResult(null); }} className="text-white/30 hover:text-white"><X size={14} /></button>
      </div>

      <input value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="¿Qué necesitas? (Ej: Genera un reporte, sugiere preguntas...)"
        className="w-full bg-black/30 border border-purple-500/20 rounded-xl px-4 py-2.5 font-sans text-[13px] text-white focus:border-purple-400 outline-none"
        onKeyDown={e => e.key === "Enter" && generateHelp()} />

      <button onClick={generateHelp} disabled={loading}
        className="w-full bg-purple-500/20 text-purple-300 font-sans font-bold text-[12px] py-2.5 rounded-xl hover:bg-purple-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-40">
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Lightbulb size={14} />}
        {loading ? "Procesando..." : "Generar con IA"}
      </button>

      {result && (
        <div className="space-y-3">
          {result.suggestions?.length > 0 && (
            <div>
              <p className="font-sans text-[9px] font-bold text-purple-300 uppercase tracking-wider mb-1">SUGERENCIAS</p>
              {result.suggestions.map((s, i) => (
                <p key={i} className="font-sans text-[12px] text-white/60 flex items-start gap-2 mb-1">
                  <Lightbulb size={10} className="text-purple-400 mt-1 shrink-0" /> {s}
                </p>
              ))}
            </div>
          )}
          {result.auto_report && (
            <div>
              <p className="font-sans text-[9px] font-bold text-purple-300 uppercase tracking-wider mb-1">REPORTE AUTO-GENERADO</p>
              <p className="font-serif text-[12px] text-white/55 leading-relaxed">{result.auto_report}</p>
            </div>
          )}
          {result.follow_up_actions?.length > 0 && (
            <div>
              <p className="font-sans text-[9px] font-bold text-emerald-300 uppercase tracking-wider mb-1">PRÓXIMOS PASOS</p>
              {result.follow_up_actions.map((a, i) => (
                <p key={i} className="font-sans text-[11px] text-emerald-300/70">✓ {a}</p>
              ))}
            </div>
          )}
          {onSuggestion && <button onClick={() => onSuggestion(result)} className="text-ndfm-gold font-sans text-[11px] font-bold hover:underline">Aplicar sugerencias →</button>}
        </div>
      )}
    </div>
  );
}