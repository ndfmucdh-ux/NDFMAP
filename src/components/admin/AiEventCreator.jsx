import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Check, X, Calendar, Clock, MapPin, Image } from "lucide-react";

export default function AiEventCreator({ onCreated, onClose }) {
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setResult(null);
    const aiResult = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres el asistente de planificación de eventos para una iglesia cristiana llamada "Nación de Fe Michigan". El usuario describe un evento de forma casual y tú generas toda la información necesaria.

Descripción del usuario: "${prompt}"

Genera lo siguiente en español:
- title: Título atractivo y profesional del evento
- description: Descripción persuasiva de 2-3 párrafos que invite a asistir
- date: Fecha sugerida en formato YYYY-MM-DD (elige una fecha razonable si no se especifica)
- time: Hora sugerida (ej: "10:00 AM")
- location: Ubicación sugerida
- category: Categoría del evento
- itinerary: Itinerario detallado como texto con tiempos y actividades
- image_prompt: Prompt en inglés para generar una imagen de portada profesional para este evento`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          date: { type: "string" },
          time: { type: "string" },
          location: { type: "string" },
          category: { type: "string" },
          itinerary: { type: "string" },
          image_prompt: { type: "string" }
        }
      }
    });
    
    // Generate cover image
    let imageUrl = "";
    try {
      const img = await base44.integrations.Core.GenerateImage({
        prompt: `${aiResult.image_prompt}. Professional event poster style, warm lighting, high quality, church community event.`
      });
      imageUrl = img.url;
    } catch {}
    
    setResult({ ...aiResult, image_url: imageUrl });
    setGenerating(false);
  };

  const handlePublish = async () => {
    if (!result) return;
    setSaving(true);
    const evento = await base44.entities.Evento.create({
      title: result.title,
      description: `${result.description}\n\n📋 ITINERARIO:\n${result.itinerary}`,
      date: result.date,
      time: result.time,
      location: result.location,
      category: result.category,
      image_url: result.image_url,
      featured: true,
      capacity: 100,
    });
    setSaving(false);
    onCreated?.(evento);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-ndfm-surface border-b border-white/8 rounded-t-3xl p-5 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-[18px]">Asistente de Eventos IA</h3>
              <p className="font-sans text-[11px] text-white/40">Describe tu evento y la IA lo creará</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white p-2"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-5">
          {!result ? (
            <>
              <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={4}
                placeholder="Ej: Retiro de jóvenes para verano, quiero que sea un fin de semana en un campamento con adoración, actividades al aire libre y enseñanzas sobre identidad en Cristo..."
                className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-purple-500 outline-none resize-none placeholder:text-white/25" />
              <button onClick={handleGenerate} disabled={generating || !prompt.trim()}
                className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-sans font-bold text-[14px] rounded-xl disabled:opacity-40 flex items-center justify-center gap-2 shadow-lg">
                {generating ? <><Loader2 size={16} className="animate-spin" /> Generando evento...</> : <><Sparkles size={16} /> Generar con IA</>}
              </button>
            </>
          ) : (
            <>
              {result.image_url && (
                <div className="relative rounded-2xl overflow-hidden h-[180px]">
                  <img src={result.image_url} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <span className="font-sans text-[9px] bg-ndfm-gold text-ndfm-dark font-bold px-2 py-0.5 rounded-full uppercase">{result.category}</span>
                    <h4 className="font-serif font-bold text-white text-[20px] mt-1">{result.title}</h4>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 text-white/50 font-sans text-[12px]">
                <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg border border-white/8"><Calendar size={12} className="text-ndfm-gold" /> {result.date}</span>
                <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg border border-white/8"><Clock size={12} className="text-ndfm-gold" /> {result.time}</span>
                <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg border border-white/8"><MapPin size={12} className="text-ndfm-gold" /> {result.location}</span>
              </div>

              <div>
                <p className="font-sans text-[10px] text-white/30 uppercase tracking-wider font-bold mb-2">Descripción</p>
                <p className="font-sans text-[13px] text-white/70 leading-relaxed whitespace-pre-line">{result.description}</p>
              </div>

              <div className="bg-ndfm-gold/5 border border-ndfm-gold/15 rounded-xl p-4">
                <p className="font-sans text-[10px] text-ndfm-gold uppercase tracking-wider font-bold mb-2">📋 Itinerario Sugerido</p>
                <p className="font-sans text-[12px] text-white/60 leading-relaxed whitespace-pre-line">{result.itinerary}</p>
              </div>

              {/* Editable fields */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input value={result.date} onChange={e => setResult({...result, date: e.target.value})} type="date" className="px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
                  <input value={result.time} onChange={e => setResult({...result, time: e.target.value})} placeholder="Hora" className="px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
                </div>
                <input value={result.location} onChange={e => setResult({...result, location: e.target.value})} placeholder="Ubicación" className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
              </div>

              <div className="flex gap-3">
                <button onClick={() => { setResult(null); setPrompt(""); }} className="flex-1 py-3 bg-white/5 border border-white/10 text-white/60 font-sans font-bold text-[13px] rounded-xl hover:bg-white/10 transition-colors">Regenerar</button>
                <button onClick={handlePublish} disabled={saving} className="flex-1 py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl shadow-gold disabled:opacity-40 flex items-center justify-center gap-2">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Publicar Evento
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}