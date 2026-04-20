import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Trash2, Save, Upload, GripVertical, Eye, EyeOff, X } from "lucide-react";
import AiImageGenerator from "../AiImageGenerator";

export default function SliderEditor({ onClose }) {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    base44.entities.HeroSlide.list("order", 20).then(res => {
      setSlides(res);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const addSlide = async () => {
    setSaving(true);
    const s = await base44.entities.HeroSlide.create({
      title: "Nuevo Slide",
      subtitle: "",
      image_url: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&q=80",
      href: "/",
      cta: "Ver más",
      order: slides.length,
      active: true,
    });
    setSlides([...slides, s]);
    setSaving(false);
  };

  const updateSlide = async (id, field, value) => {
    setSlides(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const saveSlide = async (slide) => {
    setSaving(true);
    await base44.entities.HeroSlide.update(slide.id, {
      title: slide.title,
      subtitle: slide.subtitle,
      image_url: slide.image_url,
      href: slide.href,
      cta: slide.cta,
      order: slide.order,
      active: slide.active,
    });
    setSaving(false);
  };

  const deleteSlide = async (id) => {
    await base44.entities.HeroSlide.delete(id);
    setSlides(prev => prev.filter(s => s.id !== id));
  };

  const handleUpload = async (id, file) => {
    setSaving(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    updateSlide(id, "image_url", file_url);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[700px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif font-bold text-white text-[20px]">Editor de Slider</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>

        {loading ? (
          <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="space-y-4">
            {slides.map((slide, idx) => (
              <div key={slide.id} className="bg-black/30 border border-white/8 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <GripVertical size={16} className="text-white/20 shrink-0" />
                  <span className="font-sans text-[10px] text-white/30 font-bold">#{idx + 1}</span>
                  <div className="flex-1" />
                  <button onClick={() => { updateSlide(slide.id, "active", !slide.active); }} className={`p-1.5 rounded-lg ${slide.active ? "text-green-400" : "text-white/20"}`}>
                    {slide.active ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                  <button onClick={() => deleteSlide(slide.id)} className="p-1.5 text-red-400/50 hover:text-red-400 rounded-lg"><Trash2 size={14} /></button>
                </div>

                {slide.image_url && (
                  <img src={slide.image_url} className="w-full h-24 object-cover rounded-xl border border-white/10" />
                )}

                <div className="grid grid-cols-2 gap-2">
                  <input value={slide.title} onChange={e => updateSlide(slide.id, "title", e.target.value)} placeholder="Título" className="col-span-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 font-sans text-[13px] text-white focus:border-ndfm-gold outline-none" />
                  <input value={slide.subtitle || ""} onChange={e => updateSlide(slide.id, "subtitle", e.target.value)} placeholder="Subtítulo" className="col-span-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none" />
                  <input value={slide.href || ""} onChange={e => updateSlide(slide.id, "href", e.target.value)} placeholder="Enlace (/ruta)" className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none" />
                  <input value={slide.cta || ""} onChange={e => updateSlide(slide.id, "cta", e.target.value)} placeholder="Botón texto" className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none" />
                </div>

                <div className="flex gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 bg-white/5 border border-white/10 rounded-xl py-2 cursor-pointer hover:bg-white/8 transition-colors">
                    <Upload size={12} className="text-ndfm-gold" /> <span className="font-sans text-[11px] text-white/60 font-bold">Subir Imagen</span>
                    <input type="file" className="hidden" accept="image/*" onChange={e => { if (e.target.files[0]) handleUpload(slide.id, e.target.files[0]); }} />
                  </label>
                  <button onClick={() => saveSlide(slide)} className="flex items-center gap-1.5 px-4 py-2 bg-ndfm-gold/15 border border-ndfm-gold/30 rounded-xl text-ndfm-gold font-sans text-[11px] font-bold hover:bg-ndfm-gold/25 transition-colors">
                    <Save size={12} /> Guardar
                  </button>
                </div>
              </div>
            ))}

            <button onClick={addSlide} disabled={saving} className="w-full py-3 bg-ndfm-gold/10 border border-ndfm-gold/20 border-dashed rounded-2xl text-ndfm-gold font-sans text-[12px] font-bold flex items-center justify-center gap-2 hover:bg-ndfm-gold/20 transition-colors">
              <Plus size={14} /> Añadir Slide
            </button>
          </div>
        )}
      </div>
    </div>
  );
}