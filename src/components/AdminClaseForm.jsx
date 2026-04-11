import React, { useState } from "react";
import { X, Upload, Wand2, Loader2, Save } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AiImageGenerator from "./AiImageGenerator";

const LEVELS = ["Fundamentos", "Crecimiento", "Intermedio", "Avanzado"];

export default function AdminClaseForm({ initialData, onSave, onClose }) {
  const [form, setForm] = useState({
    title: initialData?.title || "",
    level: initialData?.level || "Fundamentos",
    icon: initialData?.icon || "BookOpen",
    image: initialData?.image || "",
    content: initialData?.content || "",
  });
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleAiGenerate = async () => {
    if (!form.title.trim()) return alert("Escribe un título primero.");
    setGenerating(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un pastor y maestro bíblico de la iglesia Nación de Fe Michigan. Genera una clase de discipulado completa con el siguiente título: "${form.title}" para nivel "${form.level}".

INSTRUCCIONES OBLIGATORIAS:
- Usa "Padre" en vez de "Dios" en todo momento.
- Usa "Las Escrituras del Padre" en vez de "Palabra de Dios".
- Escribe desde una perspectiva de VICTORIA, la obra completa de la cruz. Nunca desde victimismo.
- El tono debe ser cálido, pastoral, invitante y profesional.

FORMATO EXACTO (usa Markdown):

> **Idea Central**  
> [Una oración poderosa resumiendo el mensaje central]

### Introducción

[2-3 párrafos introductorios cálidos y relevantes]

### 📖 Versículo Clave

**[Cita bíblica completa]** — "[Texto del versículo]"

### Explicación

[2-3 párrafos de explicación profunda pero accesible]

### Referencias Bíblicas

**[Cita 1]** — [Breve contexto]

**[Cita 2]** — [Breve contexto]

### ✅ Puntos de Acción

1. [Acción práctica y específica]
2. [Acción práctica y específica]
3. [Acción práctica y específica]
4. [Acción práctica y específica]
5. [Acción práctica y específica]

### 🔥 Llamado

[Párrafo de llamado a la acción / salvación]

**[Versículo de salvación]**

### 🙏 Oración de Intercesión

"[Oración completa pastoral]"

**[Versículo final de cierre]**`,
        model: "claude_sonnet_4_6"
      });
      setForm(prev => ({ ...prev, content: result }));
    } catch(e) {
      alert("Error generando contenido. Intenta de nuevo.");
    }
    setGenerating(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSaving(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: { raw_text: { type: "string" } }
        }
      });
      
      if (result.status === "success" && result.output?.raw_text) {
        const formatted = await base44.integrations.Core.InvokeLLM({
          prompt: `Toma el siguiente texto de una clase y reformatéalo EXACTAMENTE en el formato de clase de discipulado de Nación de Fe Michigan. Usa Markdown.

INSTRUCCIONES:
- Usa "Padre" en vez de "Dios".
- Usa "Las Escrituras del Padre" en vez de "Palabra de Dios".
- Perspectiva de VICTORIA, obra completa de la cruz.

FORMATO:
> **Idea Central** → [resumen]
### Introducción → [contenido]
### 📖 Versículo Clave → [versículo principal]
### Explicación → [contenido]
### Referencias Bíblicas → [2 referencias]
### ✅ Puntos de Acción → [5 puntos]
### 🔥 Llamado → [llamado + versículo]
### 🙏 Oración de Intercesión → [oración + versículo]

TEXTO ORIGINAL:
${result.output.raw_text}`,
          model: "claude_sonnet_4_6"
        });
        setForm(prev => ({ ...prev, content: formatted }));
      }
    } catch(e) {
      alert("Error procesando archivo.");
    }
    setSaving(false);
  };

  const handleSave = () => {
    if (!form.title || !form.content) return alert("Título y contenido son requeridos.");
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 md:p-8 max-w-[650px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif font-bold text-white text-[22px]">{initialData ? "Editar" : "Nueva"} Clase</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white p-1"><X size={20}/></button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Título</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Ej: La Fe que Agrada al Padre" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif text-[16px] focus:border-ndfm-gold outline-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Nivel</label>
              <select value={form.level} onChange={e => setForm({...form, level: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Icono</label>
              <select value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                {["Sparkles","Star","Shield","Heart","Flame","Users","Zap","Cross","BookOpen"].map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Imagen de Portada</label>
            {form.image && <img src={form.image} className="w-full h-32 object-cover rounded-xl mb-3 border border-white/10" />}
            <label className="flex items-center justify-center gap-2 w-full bg-black/40 border border-white/20 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
              <Upload size={16} className="text-ndfm-gold" />
              <span className="font-sans text-[13px] font-bold text-white">Subir Imagen</span>
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setForm({...form, image: file_url});
              }} />
            </label>
            <AiImageGenerator onImageGenerated={(url) => setForm({...form, image: url})} contextHint="discipleship class header image, warm, spiritual" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider">Contenido</label>
              <div className="flex gap-2">
                <label className="flex items-center gap-1.5 bg-blue-500/15 border border-blue-500/30 text-blue-300 font-sans text-[11px] font-bold px-3 py-1.5 rounded-lg cursor-pointer hover:bg-blue-500/25 transition-colors">
                  <Upload size={12}/> Subir Archivo
                  <input type="file" className="hidden" accept=".pdf,.doc,.docx,.txt,.md" onChange={handleFileUpload} />
                </label>
                <button onClick={handleAiGenerate} disabled={generating} className="flex items-center gap-1.5 bg-purple-500/15 border border-purple-500/30 text-purple-300 font-sans text-[11px] font-bold px-3 py-1.5 rounded-lg hover:bg-purple-500/25 transition-colors disabled:opacity-50">
                  {generating ? <Loader2 size={12} className="animate-spin"/> : <Wand2 size={12}/>} Generar con IA
                </button>
              </div>
            </div>
            <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} rows={12} placeholder="Escribe o genera el contenido en formato Markdown..." className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none leading-relaxed" />
            <p className="font-sans text-[10px] text-white/30 mt-1">Usa Markdown. Sube un archivo o genera con IA — el contenido se formateará automáticamente al estilo NDFM.</p>
          </div>

          <button onClick={handleSave} disabled={saving} className="w-full py-4 mt-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] rounded-xl hover:bg-ndfm-gold-light transition-colors shadow-gold flex items-center justify-center gap-2">
            {saving ? <Loader2 size={16} className="animate-spin"/> : <><Save size={16}/> Guardar Clase</>}
          </button>
        </div>
      </div>
    </div>
  );
}