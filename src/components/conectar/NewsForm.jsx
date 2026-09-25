import { useState } from 'react';
import { Sparkles, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import AiImageGenerator from '@/components/AiImageGenerator';
import ConnectModal from './ConnectModal';
import { calmInput, calmPrimary } from './connectStyles';
import useTx from './useTx';

const Field = ({ label, children }) => <label className="block font-body text-xs font-semibold text-calm-muted">{label}<span className="mt-1 block">{children}</span></label>;

export default function NewsForm({ initial, onSave, onClose }) {
  const tx = useTx();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const generate = async () => {
    if (!form.title) { toast.error(tx('Escribe un título primero.', 'Write a title first.')); return; }
    setAi(true);
    const res = await base44.integrations.Core.InvokeLLM({ prompt: `Escribe un artículo/noticia completo en español para la iglesia Nación de Fe Michigan sobre "${form.title}" en formato Markdown. Usa ### para secciones, **negrita**, > para citas y listas con -. Tono pastoral, inspirador y profesional. 4-6 párrafos.` });
    set('content', typeof res === 'string' ? res : res.content || '');
    setAi(false);
  };
  const uploadDoc = async (file) => {
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const extracted = await base44.integrations.Core.ExtractDataFromUploadedFile({ file_url, json_schema: { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' } } } });
      if (extracted?.output) setForm(f => ({ ...f, content: extracted.output.content || '', title: f.title || extracted.output.title || '' }));
    } catch { toast.error(tx('Error procesando documento.', 'Could not process document.')); }
    setBusy(false);
  };
  const uploadImage = async (file) => {
    setBusy(true);
    try { const { file_url } = await base44.integrations.Core.UploadFile({ file }); set('image_url', file_url); }
    catch { toast.error(tx('Error al subir la imagen.', 'Could not upload image.')); }
    setBusy(false);
  };
  const save = async () => { setBusy(true); await onSave(form); setBusy(false); };

  return (
    <ConnectModal title={form.id ? tx('Editar noticia', 'Edit article') : tx('Publicar noticia', 'Publish article')} onClose={onClose} wide>
      <div className="space-y-4">
        <Field label={tx('Título', 'Title')}><input className={calmInput} value={form.title} onChange={e => set('title', e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={tx('Categoría', 'Category')}><input className={calmInput} value={form.category} onChange={e => set('category', e.target.value)} /></Field>
          <Field label={tx('Fecha a mostrar', 'Display date')}><input className={calmInput} value={form.date} onChange={e => set('date', e.target.value)} placeholder="15 Abr 2026" /></Field>
        </div>
        <Field label={tx('Resumen', 'Summary')}><textarea className={`${calmInput} resize-none`} rows={2} value={form.excerpt} onChange={e => set('excerpt', e.target.value)} /></Field>
        <div>
          <div className="mb-1 flex items-center justify-between font-body text-xs font-semibold text-calm-muted">
            {tx('Contenido (Markdown)', 'Content (Markdown)')}
            <button type="button" onClick={generate} disabled={ai} className="inline-flex min-h-9 items-center gap-1 text-calm-sage disabled:opacity-50"><Sparkles size={13} /> {ai ? tx('Generando…', 'Generating…') : tx('Generar con IA', 'Generate with AI')}</button>
          </div>
          <textarea className={`${calmInput} resize-y font-mono text-xs`} rows={7} value={form.content} onChange={e => set('content', e.target.value)} aria-label={tx('Contenido', 'Content')} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-calm-line font-body text-sm text-calm-muted hover:border-calm-sage"><Upload size={15} /> {tx('Subir documento', 'Upload document')}<input type="file" className="hidden" accept=".pdf,.docx,.doc,.txt,.csv,.xlsx" onChange={e => e.target.files[0] && uploadDoc(e.target.files[0])} /></label>
          <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-calm-line font-body text-sm text-calm-muted hover:border-calm-sage"><Upload size={15} /> {tx('Imagen de portada', 'Cover image')}<input type="file" className="hidden" accept="image/*" onChange={e => e.target.files[0] && uploadImage(e.target.files[0])} /></label>
        </div>
        {form.image_url && <img src={form.image_url} alt="" className="h-28 w-full rounded-xl object-cover" />}
        <AiImageGenerator onImageGenerated={url => set('image_url', url)} contextHint="news article cover image" />
        <button type="button" onClick={save} disabled={busy || !form.title} className={`${calmPrimary} w-full`}>{busy ? tx('Guardando…', 'Saving…') : tx('Publicar noticia', 'Publish article')}</button>
      </div>
    </ConnectModal>
  );
}