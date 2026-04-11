import { useState } from "react";
import { X, Send, Upload, Image } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CATS = ["Agradecimiento", "Sanidad", "Provisión", "Familia", "General"];

export default function MuroNewPostModal({ onClose, onSubmit }) {
  const [texto, setTexto] = useState("");
  const [categoria, setCategoria] = useState("Agradecimiento");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleImage = async (file) => {
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setImageUrl(file_url);
    setUploading(false);
  };

  const handleSubmit = async () => {
    if (!texto.trim()) return;
    setSubmitting(true);
    await onSubmit({ texto, categoria, image_url: imageUrl });
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-end md:items-center justify-center" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-t-3xl md:rounded-3xl w-full max-w-[500px] shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-white/8 flex justify-between items-center">
          <h3 className="font-serif font-bold text-white text-[18px]">Compartir en el Muro</h3>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {CATS.map(c => (
              <button key={c} onClick={() => setCategoria(c)}
                className={`px-3 py-1.5 rounded-full font-sans text-[11px] font-bold border transition-all ${categoria === c ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold' : 'bg-white/5 text-white/40 border-white/10'}`}>
                {c}
              </button>
            ))}
          </div>

          <textarea value={texto} onChange={e => setTexto(e.target.value)} rows={4}
            placeholder="¿Qué quieres compartir? Da gracias, comparte un milagro..."
            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif text-[15px] focus:border-ndfm-gold outline-none resize-none" />

          {imageUrl ? (
            <div className="relative">
              <img src={imageUrl} className="w-full h-32 object-cover rounded-xl border border-white/10" />
              <button onClick={() => setImageUrl("")} className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full"><X size={14} /></button>
            </div>
          ) : (
            <label className="flex items-center justify-center gap-2 w-full py-3 bg-white/5 border border-dashed border-white/15 rounded-xl cursor-pointer hover:bg-white/8 transition-colors">
              {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <Image size={16} className="text-white/30" />}
              <span className="font-sans text-[12px] text-white/30">{uploading ? "Subiendo..." : "Agregar imagen (opcional)"}</span>
              <input type="file" className="hidden" accept="image/*" onChange={e => { if (e.target.files[0]) handleImage(e.target.files[0]); }} />
            </label>
          )}

          <p className="font-sans text-[10px] text-white/20 text-center">Tu publicación será revisada por el equipo pastoral antes de ser visible.</p>

          <button onClick={handleSubmit} disabled={!texto.trim() || submitting}
            className="w-full py-3.5 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2">
            {submitting ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Send size={14} />}
            Publicar
          </button>
        </div>
      </div>
    </div>
  );
}