import { useState } from "react";
import { X, Send, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function TaskSubmitModal({ task, onClose, onSaved }) {
  const [text, setText] = useState(task.submission_text || "");
  const [fileUrl, setFileUrl] = useState(task.submission_file_url || "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
    setFileUrl(file_uri);
    setUploading(false);
  };

  const handleSubmit = async () => {
    setSaving(true);
    await base44.entities.EventoTarea.update(task.id, {
      submission_text: text,
      submission_file_url: fileUrl,
      status: "completada",
      completed_at: new Date().toISOString(),
    });
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end lg:items-center justify-center" onClick={onClose}>
      <div className="bg-ndfm-surface border-t lg:border border-ndfm-gold/20 rounded-t-3xl lg:rounded-3xl w-full max-w-[500px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-ndfm-surface border-b border-white/8 p-4 flex items-center justify-between rounded-t-3xl z-10">
          <h3 className="font-serif font-bold text-white text-[18px]">Entregar: {task.title}</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Tu respuesta</label>
            <textarea value={text} onChange={e => setText(e.target.value)} rows={6} placeholder="Escribe tu respuesta aquí..."
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none resize-none" />
          </div>
          <div>
            <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
              {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" />
                : <><Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] text-white/60">Adjuntar archivo</span></>}
              <input type="file" className="hidden" onChange={handleUpload} />
            </label>
            {fileUrl && <p className="font-sans text-[10px] text-green-400 mt-1">✓ Archivo adjuntado</p>}
          </div>
          <button onClick={handleSubmit} disabled={saving || (!text.trim() && !fileUrl)}
            className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-xl hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 shadow-gold transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
            Entregar
          </button>
        </div>
      </div>
    </div>
  );
}