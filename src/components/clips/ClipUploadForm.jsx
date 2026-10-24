import { useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ConnectModal from '@/components/conectar/ConnectModal';
import { calmInput, calmPrimary } from '@/components/conectar/connectStyles';
import { CLIP_CATEGORIES, MAX_CLIP_BYTES } from './clipConfig';

/** Admin form: upload a clip file (up to 100 MB) and publish it. */
export default function ClipUploadForm({ onClose, onSaved }) {
  const [form, setForm] = useState({ title: '', speaker: '', description: '', category: 'General' });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    setError(f && f.size > MAX_CLIP_BYTES ? 'El video supera los 100 MB.' : '');
    setFile(f && f.size <= MAX_CLIP_BYTES ? f : null);
    if (f && !form.title) setForm(prev => ({ ...prev, title: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Selecciona un video.');
    setSaving(true);
    setError('');
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await base44.entities.VideoClip.create({ ...form, video_url: file_url, published: true });
      onSaved();
    } catch (err) {
      setError(err?.message || 'No se pudo subir el clip.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ConnectModal title="Nuevo clip" onClose={saving ? () => {} : onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-calm-line bg-calm-bg p-5 text-center text-sm text-calm-muted hover:border-calm-sage">
          <Upload size={22} className="text-calm-sage" />
          <span className="font-semibold text-calm-ink">{file ? file.name : 'Elegir video (MP4, MOV · máx. 100 MB)'}</span>
          {file && <span>{(file.size / 1048576).toFixed(1)} MB</span>}
          <input type="file" accept="video/*" onChange={pickFile} className="sr-only" />
        </label>
        <input required value={form.title} onChange={set('title')} placeholder="Título del clip" className={calmInput} />
        <input value={form.speaker} onChange={set('speaker')} placeholder="Predicador" className={calmInput} />
        <textarea value={form.description} onChange={set('description')} placeholder="Descripción (opcional)" rows={2} className={calmInput} />
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Categoría">
          {CLIP_CATEGORIES.map(c => (
            <button key={c} type="button" role="radio" aria-checked={form.category === c} onClick={() => setForm({ ...form, category: c })}
              className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors ${form.category === c ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink'}`}>{c}</button>
          ))}
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className={`${calmPrimary} w-full`}>
          {saving ? <><Loader2 size={16} className="animate-spin" /> Subiendo…</> : 'Publicar clip'}
        </button>
      </form>
    </ConnectModal>
  );
}