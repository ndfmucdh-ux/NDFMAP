import { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import AiImageGenerator from '@/components/AiImageGenerator';

/** Admin-only: replace the photo of one tour step. */
export default function TourImageEditor({ step, onSave, onClose }) {
  const [uploading, setUploading] = useState(false);
  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    await onSave(file_url);
    setUploading(false);
  };
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-[420px] rounded-3xl border border-calm-line bg-calm-paper p-6 text-calm-ink" onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading text-lg font-bold">Imagen: {step.eyebrow}</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-calm-muted"><X size={18} /></button>
        </div>
        <label className="mb-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-calm-line py-3 font-body text-sm font-semibold hover:bg-calm-sand">
          {uploading ? <Loader2 size={16} className="animate-spin text-calm-sage" /> : <><Upload size={16} className="text-calm-sage" /> Subir imagen</>}
          <input type="file" className="hidden" accept="image/*" onChange={upload} />
        </label>
        <AiImageGenerator onImageGenerated={onSave} contextHint={`virtual tour: ${step.title}`} />
      </div>
    </div>
  );
}