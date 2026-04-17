import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Check, BookOpen, Map, GraduationCap, Flame } from "lucide-react";

const CONTENT_TYPES = [
  { key: "devocional", label: "Devocional", icon: Flame, color: "from-orange-500 to-red-600", supportsSeries: true },
  { key: "plan_lectura", label: "Plan de Lectura", icon: BookOpen, color: "from-amber-500 to-orange-600", supportsSeries: false },
  { key: "ruta_aprendizaje", label: "Ruta de Aprendizaje", icon: Map, color: "from-indigo-500 to-purple-600", supportsSeries: false },
  { key: "clase_discipulado", label: "Clase Discipulado", icon: GraduationCap, color: "from-emerald-500 to-teal-600", supportsSeries: false },
];

export default function AiContentGenerator() {
  const [contentType, setContentType] = useState("devocional");
  const [prompt, setPrompt] = useState("");
  const [isSeries, setIsSeries] = useState(false);
  const [seriesCount, setSeriesCount] = useState(7);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);

  const selected = CONTENT_TYPES.find(t => t.key === contentType);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setResult(null);
    const res = await base44.functions.invoke("generateAiContent", {
      contentType, prompt, isSeries, seriesCount
    });
    setResult(res.data);
    setGenerating(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-emerald-500/20 rounded-3xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-white text-[18px]">Generador de Contenido IA</h3>
            <p className="font-sans text-[11px] text-white/40">Crea devocionales, planes, rutas y clases con IA</p>
          </div>
        </div>

        {/* Type selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          {CONTENT_TYPES.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.key} onClick={() => { setContentType(t.key); setResult(null); }}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${contentType === t.key ? 'bg-white/10 border-ndfm-gold/40' : 'bg-black/20 border-white/5 hover:border-white/15'}`}>
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${t.color} flex items-center justify-center`}>
                  <Icon size={16} className="text-white" />
                </div>
                <span className={`font-sans text-[10px] font-bold ${contentType === t.key ? 'text-ndfm-gold' : 'text-white/50'}`}>{t.label}</span>
              </button>
            );
          })}
        </div>

        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3}
          placeholder={`Ej: "${contentType === 'devocional' ? 'Serie sobre la identidad en Cristo para jóvenes' : contentType === 'plan_lectura' ? 'Plan de 30 días leyendo los Evangelios' : contentType === 'ruta_aprendizaje' ? 'Ruta de fundamentos de fe para nuevos creyentes' : 'Clase sobre el Espíritu Santo y sus dones'}"`}
          className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none resize-none focus:border-emerald-500 placeholder:text-white/25 mb-3" />

        {selected?.supportsSeries && (
          <div className="flex items-center gap-4 mb-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isSeries} onChange={e => setIsSeries(e.target.checked)} className="w-4 h-4 accent-ndfm-gold rounded" />
              <span className="font-sans text-[12px] text-white/60">Generar como serie</span>
            </label>
            {isSeries && (
              <input type="number" value={seriesCount} onChange={e => setSeriesCount(parseInt(e.target.value) || 7)} min={2} max={30}
                className="w-20 px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] outline-none focus:border-ndfm-gold" />
            )}
          </div>
        )}

        <button onClick={handleGenerate} disabled={generating || !prompt.trim()}
          className={`w-full py-3 bg-gradient-to-r ${selected?.color || 'from-emerald-500 to-teal-600'} text-white font-sans font-bold text-[13px] rounded-xl disabled:opacity-40 flex items-center justify-center gap-2`}>
          {generating ? <><Loader2 size={14} className="animate-spin" /> Generando con IA avanzada...</> : <><Sparkles size={14} /> Generar {selected?.label}</>}
        </button>

        {generating && (
          <p className="font-sans text-[11px] text-white/30 text-center mt-2">Esto puede tomar 30-60 segundos (genera contenido + imágenes)</p>
        )}
      </div>

      {/* Result */}
      {result && (
        <div className="bg-ndfm-surface border border-green-500/20 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Check size={16} className="text-green-400" />
            <h4 className="font-sans font-bold text-green-400 text-[14px]">¡{result.count} {selected?.label}(s) creado(s) exitosamente!</h4>
          </div>
          <div className="space-y-2">
            {(result.created || []).map((item, i) => (
              <div key={i} className="flex items-center gap-3 bg-black/20 rounded-xl p-3 border border-white/5">
                {item.image_url && <img src={item.image_url} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />}
                <div className="min-w-0">
                  <p className="font-sans font-bold text-white text-[13px] truncate">{item.title}</p>
                  <p className="font-sans text-[10px] text-white/40">{item.categoria || item.category || item.level || ""}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}