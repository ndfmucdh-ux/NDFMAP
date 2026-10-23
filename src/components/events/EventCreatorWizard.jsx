import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { motion } from "framer-motion";
import { X, Sparkles, Calendar, MapPin, Clock, Users, Image, Wand2, Loader2, ChevronRight, ChevronLeft, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AiImageGenerator from "../AiImageGenerator";

const CATEGORIES = ["Adoración", "Jóvenes", "Familia", "Celebración", "Discipulado", "Matrimonios", "Conferencia", "Retiro", "Outreach", "General"];

const STEPS = [
  { id: 1, label: "Describe tu evento", icon: Sparkles },
  { id: 2, label: "Detalles", icon: Calendar },
  { id: 3, label: "Imagen & Revisión", icon: Image },
];

export default function EventCreatorWizard({ onClose, onCreated }) {
  const [step, setStep] = useState(1);
  const [aiDescription, setAiDescription] = useState("");
  const [generatingAi, setGeneratingAi] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", date: "", time: "", location: "", category: "General", image_url: "", featured: false, capacity: 100
  });
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const handleAiGenerate = async () => {
    if (!aiDescription.trim()) return;
    setGeneratingAi(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Basándote en esta descripción de un evento de iglesia: "${aiDescription}", genera los detalles del evento en español. Sé creativo y espiritual.`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string", description: "Título atractivo del evento" },
          description: { type: "string", description: "Descripción de 2-3 oraciones, inspiradora y espiritual" },
          category: { type: "string", enum: CATEGORIES },
          suggested_scripture: { type: "string", description: "Un versículo bíblico relacionado" }
        }
      }
    });
    if (result) {
      setForm(prev => ({
        ...prev,
        title: result.title || prev.title,
        description: (result.description || "") + (result.suggested_scripture ? `\n\n📖 ${result.suggested_scripture}` : ""),
        category: result.category || prev.category,
      }));
    }
    setGeneratingAi(false);
    setStep(2);
  };

  const handleSave = async () => {
    if (!form.title || !form.date) return;
    setSaving(true);
    let imageUrl = form.image_url;
    if (selectedImage) {
      const res = await base44.integrations.Core.UploadFile({ file: selectedImage });
      imageUrl = res.file_url;
    }
    const ev = await base44.entities.Evento.create({ ...form, image_url: imageUrl });
    setSaving(false);
    onCreated(ev);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl max-w-[600px] w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ndfm-gold/20 to-amber-500/10 flex items-center justify-center">
              <Sparkles size={18} className="text-ndfm-gold" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-white text-[18px]">Crear Evento</h2>
              <p className="font-sans text-[11px] text-white/40">Gather in Grace</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X size={20} /></button>
        </div>

        {/* Step Indicators */}
        <div className="px-6 pt-4 flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1">
              <div className={`flex items-center gap-2 ${step >= s.id ? "text-ndfm-gold" : "text-white/20"}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold border transition-all ${step > s.id ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : step === s.id ? "border-ndfm-gold text-ndfm-gold" : "border-white/15 text-white/20"}`}>
                  {step > s.id ? <CheckCircle2 size={14} /> : s.id}
                </div>
                <span className="font-sans text-[10px] font-bold hidden sm:block">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`flex-1 h-px mx-2 ${step > s.id ? "bg-ndfm-gold/50" : "bg-white/10"}`} />}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          {/* Step 1: AI Description */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="font-serif text-white/60 text-[14px] leading-relaxed">Describe tu evento en palabras simples y la IA te ayudará con los detalles.</p>
              <textarea
                value={aiDescription}
                onChange={e => setAiDescription(e.target.value)}
                placeholder="Ej: Noche de adoración con banda en vivo para jóvenes, este viernes..."
                className="w-full h-36 bg-white/5 border border-white/10 rounded-2xl p-4 font-serif text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-ndfm-gold/40 resize-none"
              />
              <div className="flex gap-3">
                <button onClick={handleAiGenerate} disabled={generatingAi || !aiDescription.trim()} className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-sans font-bold text-[13px] py-3.5 rounded-xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]">
                  {generatingAi ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                  {generatingAi ? "Generando..." : "Generar con IA"}
                </button>
                <button onClick={() => setStep(2)} className="flex items-center gap-1 px-6 py-3.5 rounded-xl border border-white/15 text-white/50 font-sans font-bold text-[13px] hover:border-white/30 transition-all">
                  Manual <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="space-y-4">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título del evento *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={3} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold resize-none outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ndfm-gold/50" />
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full pl-9 pr-3 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
                </div>
                <div className="relative">
                  <Clock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ndfm-gold/50" />
                  <input value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} placeholder="7:00 PM" className="w-full pl-9 pr-3 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
                </div>
              </div>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ndfm-gold/50" />
                <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Lugar" className="w-full pl-9 pr-3 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <NativeSelect value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none">
                  {CATEGORIES.map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
                </NativeSelect>
                <div className="relative">
                  <Users size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ndfm-gold/50" />
                  <input type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 0 })} placeholder="Capacidad" className="w-full pl-9 pr-3 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} className="accent-ndfm-gold w-4 h-4" />
                <span className="font-sans text-[12px] text-white/60">Marcar como destacado</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setStep(1)} className="flex items-center gap-1 px-5 py-3 rounded-xl border border-white/15 text-white/50 font-sans font-bold text-[13px]"><ChevronLeft size={14} /> Atrás</button>
                <button onClick={() => setStep(3)} disabled={!form.title || !form.date} className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl shadow-gold disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  Siguiente <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Image & Review */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                <h3 className="font-serif font-bold text-white text-[16px]">{form.title}</h3>
                <div className="flex flex-wrap gap-3 font-sans text-[12px] text-white/50">
                  <span className="flex items-center gap-1"><Calendar size={12} className="text-ndfm-gold" /> {form.date}</span>
                  {form.time && <span className="flex items-center gap-1"><Clock size={12} className="text-ndfm-gold" /> {form.time}</span>}
                  {form.location && <span className="flex items-center gap-1"><MapPin size={12} className="text-ndfm-gold" /> {form.location}</span>}
                </div>
                {form.description && <p className="font-sans text-[12px] text-white/40 line-clamp-3">{form.description}</p>}
              </div>
              <div>
                <label className="block font-sans text-[11px] text-white/40 font-bold mb-2">Imagen del evento</label>
                <input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="URL de imagen" className="w-full px-4 py-3 font-sans text-[12px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none mb-2" />
                <input type="file" accept="image/*" onChange={e => setSelectedImage(e.target.files[0])} className="w-full text-[12px] text-white/50 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[11px] file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
              </div>
              <AiImageGenerator onImageGenerated={url => setForm({ ...form, image_url: url })} contextHint="church event promotional image" />
              {form.image_url && <img src={form.image_url} alt="Preview" className="h-32 w-full object-cover rounded-xl" />}
              <div className="flex gap-3 pt-2">
                <button onClick={() => setStep(2)} className="flex items-center gap-1 px-5 py-3 rounded-xl border border-white/15 text-white/50 font-sans font-bold text-[13px]"><ChevronLeft size={14} /> Atrás</button>
                <button onClick={handleSave} disabled={saving || !form.title || !form.date} className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-black text-[13px] py-3.5 rounded-xl shadow-gold disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  {saving ? "Creando..." : "Publicar Evento"}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}