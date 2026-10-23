import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { X, Send, ChevronLeft, ChevronRight, Upload, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function FormFillModal({ form, user, onClose, onSubmit }) {
  const fields = form.fields || [];
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Show fields one at a time for interactive feel, group small fields
  const chunks = [];
  let i = 0;
  while (i < fields.length) {
    const f = fields[i];
    if (f.type === "textarea" || f.type === "file") {
      chunks.push([f]);
      i++;
    } else if (i + 1 < fields.length && fields[i + 1].type !== "textarea" && fields[i + 1].type !== "file") {
      chunks.push([f, fields[i + 1]]);
      i += 2;
    } else {
      chunks.push([f]);
      i++;
    }
  }

  const currentFields = chunks[step] || [];
  const isLast = step === chunks.length - 1;
  const progress = chunks.length > 0 ? ((step + 1) / chunks.length) * 100 : 100;

  const canProceed = currentFields.every(f => !f.required || (data[f.label] && String(data[f.label]).trim()));

  const setValue = (label, val) => setData({ ...data, [label]: val });

  const handleFileUpload = async (label, file) => {
    setUploading(true);
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
    setValue(label, file_uri);
    setUploading(false);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    await onSubmit(form, data);
    setSubmitting(false);
  };

  const renderField = (field) => {
    const val = data[field.label] || "";
    const base = "w-full px-4 py-3.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold focus:ring-1 focus:ring-ndfm-gold/30 outline-none transition-all";

    return (
      <div key={field.label} className="mb-5">
        <label className="block font-sans text-[12px] font-bold text-white/60 mb-2">
          {field.label} {field.required && <span className="text-ndfm-gold">*</span>}
        </label>

        {field.type === "text" && <input type="text" value={val} onChange={e => setValue(field.label, e.target.value)} placeholder={field.placeholder || ""} className={base} />}
        {field.type === "email" && <input type="email" value={val} onChange={e => setValue(field.label, e.target.value)} placeholder={field.placeholder || "correo@ejemplo.com"} className={base} />}
        {field.type === "phone" && <input type="tel" value={val} onChange={e => setValue(field.label, e.target.value)} placeholder={field.placeholder || "(000) 000-0000"} className={base} />}
        {field.type === "number" && <input type="number" value={val} onChange={e => setValue(field.label, e.target.value)} placeholder={field.placeholder || ""} className={base} />}
        {field.type === "date" && <input type="date" value={val} onChange={e => setValue(field.label, e.target.value)} className={base} />}
        
        {field.type === "textarea" && (
          <textarea value={val} onChange={e => setValue(field.label, e.target.value)} rows={4} placeholder={field.placeholder || "Escribe aquí..."} className={`${base} resize-none`} />
        )}

        {field.type === "select" && (
          <NativeSelect value={val} onChange={e => setValue(field.label, e.target.value)} className={`${base} bg-ndfm-surface`}>
            <option value="" className="bg-ndfm-dark">{field.placeholder || "Selecciona..."}</option>
            {(field.options || []).map(o => <option key={o} value={o} className="bg-ndfm-dark">{o}</option>)}
          </NativeSelect>
        )}

        {field.type === "radio" && (
          <div className="space-y-2 mt-1">
            {(field.options || []).map(o => (
              <button key={o} type="button" onClick={() => setValue(field.label, o)}
                className={`w-full text-left px-4 py-3 rounded-xl border font-sans text-[13px] transition-all ${val === o ? 'bg-ndfm-gold/15 border-ndfm-gold/50 text-ndfm-gold' : 'bg-white/3 border-white/8 text-white/60 hover:border-white/20'}`}>
                <span className={`inline-block w-4 h-4 rounded-full border-2 mr-3 align-middle ${val === o ? 'border-ndfm-gold bg-ndfm-gold' : 'border-white/30'}`} />
                {o}
              </button>
            ))}
          </div>
        )}

        {field.type === "checkbox" && (
          <div className="space-y-2 mt-1">
            {(field.options || []).map(o => {
              const selected = (val || "").split("||").filter(Boolean);
              const isChecked = selected.includes(o);
              return (
                <button key={o} type="button" onClick={() => {
                  const next = isChecked ? selected.filter(s => s !== o) : [...selected, o];
                  setValue(field.label, next.join("||"));
                }}
                  className={`w-full text-left px-4 py-3 rounded-xl border font-sans text-[13px] transition-all ${isChecked ? 'bg-ndfm-gold/15 border-ndfm-gold/50 text-ndfm-gold' : 'bg-white/3 border-white/8 text-white/60 hover:border-white/20'}`}>
                  <span className={`inline-block w-4 h-4 rounded mr-3 align-middle border-2 ${isChecked ? 'border-ndfm-gold bg-ndfm-gold' : 'border-white/30'}`}>
                    {isChecked && <CheckCircle2 size={12} className="text-ndfm-dark -mt-0.5 -ml-0.5" />}
                  </span>
                  {o}
                </button>
              );
            })}
          </div>
        )}

        {field.type === "file" && (
          <div>
            {val ? (
              <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3">
                <CheckCircle2 size={16} className="text-green-400" />
                <span className="font-sans text-[12px] text-green-400 flex-1">Archivo subido</span>
                <button onClick={() => setValue(field.label, "")} className="text-white/30 hover:text-white text-[11px]">Cambiar</button>
              </div>
            ) : (
              <label className={`${base} flex items-center justify-center gap-2 cursor-pointer hover:bg-white/5 text-center ${uploading ? 'opacity-50' : ''}`}>
                {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <Upload size={16} className="text-ndfm-gold" />}
                <span className="text-white/40">{uploading ? "Subiendo..." : "Subir archivo"}</span>
                <input type="file" className="hidden" disabled={uploading} onChange={e => { if (e.target.files[0]) handleFileUpload(field.label, e.target.files[0]); }} />
              </label>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-end md:items-center justify-center" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-t-3xl md:rounded-3xl w-full max-w-[520px] max-h-[90vh] shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="shrink-0 p-5 pb-4 border-b border-white/8">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1 min-w-0 pr-4">
              <p className="font-sans text-[10px] text-ndfm-gold font-bold uppercase tracking-wider mb-0.5">{form.category}</p>
              <h3 className="font-serif font-bold text-white text-[18px] leading-tight">{form.title}</h3>
            </div>
            <button onClick={onClose} className="p-2 text-white/30 hover:text-white rounded-full hover:bg-white/10 shrink-0"><X size={18} /></button>
          </div>
          {/* Progress */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 bg-white/8 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-ndfm-gold to-ndfm-gold-light rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <span className="font-sans text-[10px] text-white/30 shrink-0">{step + 1}/{chunks.length}</span>
          </div>
        </div>

        {/* Fields */}
        <div className="flex-1 overflow-y-auto p-5">
          {currentFields.map(renderField)}
        </div>

        {/* Footer */}
        <div className="shrink-0 p-5 pt-3 border-t border-white/8 flex items-center justify-between">
          <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}
            className="flex items-center gap-1 font-sans text-[12px] font-bold text-white/30 hover:text-white disabled:opacity-20 transition-colors">
            <ChevronLeft size={16} /> Anterior
          </button>
          {isLast ? (
            <button onClick={handleSubmit} disabled={!canProceed || submitting}
              className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-7 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
              {submitting ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Send size={14} />}
              Enviar
            </button>
          ) : (
            <button onClick={() => setStep(step + 1)} disabled={!canProceed}
              className="flex items-center gap-1 font-sans text-[12px] font-bold text-ndfm-gold hover:text-ndfm-gold-light disabled:opacity-30 transition-colors">
              Siguiente <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}