import { useState } from "react";
import { Wand2, BookOpen, FileText, RefreshCw, X, Copy, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ReactMarkdown from "react-markdown";

const MODES = [
  { id: "outline", label: "Bosquejo", icon: FileText, prompt: (t) => `Genera un bosquejo de sermón detallado basado en: "${t}". Incluye: Título sugerido, Texto bíblico principal, 3-4 puntos principales con sub-puntos, Ilustración sugerida, y Conclusión con llamado a la acción. Escribe en español.` },
  { id: "verses", label: "Versículos", icon: BookOpen, prompt: (t) => `Sugiere 8-12 versículos bíblicos relevantes para un sermón sobre: "${t}". Para cada versículo incluye la referencia completa, el texto del versículo (Reina Valera 1960), y una breve nota de cómo conectarlo al tema. Escribe en español.` },
  { id: "rephrase", label: "Reformular", icon: RefreshCw, prompt: (t) => `Reformula y mejora las siguientes notas de sermón para mayor claridad, impacto y fluidez. Mantén el mensaje original pero hazlo más profesional y fácil de entender. Escribe en español:\n\n${t}` },
];

export default function SermonAiAssistant({ onClose }) {
  const [mode, setMode] = useState("outline");
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult("");
    const modeConfig = MODES.find(m => m.id === mode);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: modeConfig.prompt(input),
    });
    setResult(res);
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[640px] max-h-[90vh] overflow-hidden flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <Wand2 size={18} className="text-purple-400" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-[18px]">Asistente IA de Sermones</h3>
              <p className="font-sans text-[11px] text-white/40">Genera bosquejos, versículos y más</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white p-2"><X size={18} /></button>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-2 px-6 py-4">
          {MODES.map(m => {
            const Icon = m.icon;
            return (
              <button key={m.id} onClick={() => { setMode(m.id); setResult(""); }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans text-[12px] font-bold transition-all ${mode === m.id ? 'bg-ndfm-gold text-ndfm-dark' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}>
                <Icon size={14} /> {m.label}
              </button>
            );
          })}
        </div>

        {/* Input */}
        <div className="px-6 pb-4">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={mode === "rephrase" ? "Pega tus notas de sermón aquí para reformularlas..." : mode === "verses" ? "Escribe el tema o escritura (ej: 'La fe que mueve montañas', 'Romanos 8')..." : "Escribe el tema o escritura base (ej: 'El poder de la oración', 'Juan 3:16')..."}
            rows={3}
            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-purple-400 outline-none resize-none placeholder:text-white/25"
          />
          <button onClick={handleGenerate} disabled={loading || !input.trim()}
            className="mt-3 w-full flex items-center justify-center gap-2 bg-purple-500 hover:bg-purple-400 text-white font-sans font-bold text-[13px] py-3 rounded-xl transition-colors disabled:opacity-40">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Wand2 size={15} /> Generar</>}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            <div className="relative bg-black/20 border border-white/8 rounded-2xl p-5">
              <button onClick={handleCopy} className="absolute top-3 right-3 p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-colors">
                {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              </button>
              <div className="prose prose-sm prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => <h1 className="text-ndfm-gold font-serif font-bold text-[18px] mt-4 mb-2">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-ndfm-gold font-serif font-bold text-[16px] mt-3 mb-2">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-ndfm-gold font-serif font-bold text-[14px] mt-3 mb-1">{children}</h3>,
                    p: ({ children }) => <p className="text-white/80 font-sans text-[13px] leading-relaxed mb-2">{children}</p>,
                    strong: ({ children }) => <strong className="text-ndfm-gold font-bold">{children}</strong>,
                    li: ({ children }) => <li className="text-white/75 font-sans text-[13px] leading-relaxed ml-4">{children}</li>,
                    blockquote: ({ children }) => <blockquote className="border-l-3 border-ndfm-gold/50 pl-4 italic text-white/60 my-3">{children}</blockquote>,
                  }}
                >{result}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}