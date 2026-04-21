import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Wand2 } from "lucide-react";

export default function AiEncuestaGenerator({ onGenerated }) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un experto en encuestas para iglesias. Genera una encuesta completa en español basada en esta descripción: "${prompt}".
Incluye título, descripción, categoría (una de: Mensaje, Necesidades, Evento, General, Liderazgo) y entre 3-6 preguntas variadas.
Cada pregunta debe tener tipo (opcion_multiple, escala, texto_libre) y opciones si es opcion_multiple.`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          category: { type: "string" },
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                text: { type: "string" },
                type: { type: "string" },
                options: { type: "array", items: { type: "string" } }
              }
            }
          }
        }
      }
    });
    onGenerated(res);
    setLoading(false);
    setPrompt("");
  };

  return (
    <div className="bg-purple-500/8 border border-purple-500/20 rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Wand2 size={14} className="text-purple-400" />
        <span className="font-sans text-[11px] font-bold text-purple-300">Generar Encuesta con IA</span>
      </div>
      <input
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        placeholder="Ej: Encuesta sobre satisfacción del servicio dominical..."
        className="w-full bg-black/30 border border-purple-500/20 rounded-lg px-3 py-2.5 font-sans text-[12px] text-white focus:border-purple-400 outline-none"
        onKeyDown={e => e.key === "Enter" && generate()}
      />
      <button
        onClick={generate}
        disabled={loading || !prompt.trim()}
        className="w-full bg-purple-500/20 text-purple-300 font-sans font-bold text-[12px] py-2.5 rounded-lg hover:bg-purple-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-40"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
        {loading ? "Generando..." : "Generar Encuesta"}
      </button>
    </div>
  );
}