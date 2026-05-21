import { useState } from "react";
import { Wand2, Sparkles, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

export default function AiImageGenerator({ onImageGenerated, contextHint = "" }) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setPreview(null);
    try {
      const fullPrompt = contextHint
        ? `${prompt}. Context: This image is for a Christian church community app — ${contextHint}. Make it professional, high quality, warm, and visually stunning.`
        : `${prompt}. Make it professional, high quality, warm, and visually stunning for a church community platform.`;
      const { url } = await base44.integrations.Core.GenerateImage({ prompt: fullPrompt });
      setPreview(url);
    } catch (e) {
      toast({ title: "Error generando imagen", description: "Intenta de nuevo." });
    }
    setGenerating(false);
  };

  const handleAccept = () => {
    if (preview) {
      onImageGenerated(preview);
      setOpen(false);
      setPrompt("");
      setPreview(null);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center justify-center gap-2 w-full bg-purple-500/15 border border-purple-500/30 rounded-xl py-3 cursor-pointer hover:bg-purple-500/25 transition-colors"
      >
        <Wand2 size={16} className="text-purple-400" />
        <span className="font-sans text-[13px] font-bold text-purple-300">Generar Imagen con IA</span>
      </button>
    );
  }

  return (
    <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-sans font-bold text-[13px] text-purple-300 flex items-center gap-2">
          <Sparkles size={16} /> Generador de Imágenes IA
        </h4>
        <button onClick={() => { setOpen(false); setPreview(null); setPrompt(""); }} className="text-white/40 hover:text-white p-1">
          <X size={16} />
        </button>
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Describe la imagen que deseas... Ej: Una familia adorando juntos en un ambiente cálido y luminoso, estilo fotográfico profesional"
        rows={3}
        className="w-full px-4 py-3 bg-black/30 border border-purple-500/20 rounded-xl text-white font-sans text-[13px] focus:border-purple-400 outline-none resize-none placeholder:text-white/30"
      />

      {preview && (
        <div className="relative">
          <img src={preview} alt="IA Preview" className="w-full h-40 object-cover rounded-xl border border-purple-500/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl flex items-end justify-center pb-3">
            <span className="font-sans text-[11px] text-white/80 bg-black/50 px-3 py-1 rounded-full backdrop-blur">Vista previa generada</span>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleGenerate}
          disabled={generating || !prompt.trim()}
          className="flex-1 flex items-center justify-center gap-2 bg-purple-500 hover:bg-purple-400 text-white font-sans font-bold text-[12px] py-2.5 rounded-xl transition-colors disabled:opacity-40"
        >
          {generating ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <><Wand2 size={14} /> {preview ? "Regenerar" : "Generar"}</>
          )}
        </button>
        {preview && (
          <button
            onClick={handleAccept}
            className="flex-1 bg-green-500 hover:bg-green-400 text-white font-sans font-bold text-[12px] py-2.5 rounded-xl transition-colors"
          >
            ✓ Usar esta Imagen
          </button>
        )}
      </div>
    </div>
  );
}