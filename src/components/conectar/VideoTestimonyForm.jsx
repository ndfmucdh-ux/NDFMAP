import { useState } from 'react';
import NativeSelect from "@/components/ui/NativeSelect";
import PrivateImage from "@/components/shared/PrivateImage";
import { Video, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import AiImageGenerator from '@/components/AiImageGenerator';
import ConnectModal from './ConnectModal';
import { calmInput, calmPrimary } from './connectStyles';
import useTx from './useTx';

const CATS = [['General', 'General'], ['Sanidad', 'Healing'], ['Provisión', 'Provision'], ['Restauración', 'Restoration'], ['Salvación', 'Salvation']];

export default function VideoTestimonyForm({ onSave, onClose }) {
  const tx = useTx();
  const [form, setForm] = useState({ title: '', video_url: '', thumbnail: '', category: 'General' });
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const upload = async (file) => {
    setBusy(true);
    try { const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file }); set('thumbnail', file_uri); }
    catch { toast.error(tx('Error subiendo foto', 'Could not upload photo')); }
    setBusy(false);
  };
  const save = async () => { setBusy(true); await onSave(form); setBusy(false); };
  return (
    <ConnectModal title={tx('Compartir testimonio', 'Share testimony')} onClose={onClose}>
      <div className="space-y-3">
        <input className={calmInput} value={form.title} onChange={e => set('title', e.target.value)} placeholder={tx('Título de tu testimonio *', 'Title of your testimony *')} />
        <label className="block font-body text-xs text-calm-muted">{tx('Enlace del video (YouTube, Vimeo, Google Drive) *', 'Video link (YouTube, Vimeo, Google Drive) *')}
          <span className="relative mt-1 block"><Video size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-calm-muted" /><input className={`${calmInput} pl-9`} value={form.video_url} onChange={e => set('video_url', e.target.value)} placeholder="https://" /></span>
        </label>
        <NativeSelect className={calmInput} value={form.category} onChange={e => set('category', e.target.value)} aria-label={tx('Categoría', 'Category')}>
          {CATS.map(([es, en]) => <option key={es} value={es}>{tx(es, en)}</option>)}
        </NativeSelect>
        {form.thumbnail && <PrivateImage src={form.thumbnail} alt="" className="h-32 w-full rounded-xl object-cover" />}
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-calm-line font-body text-sm text-calm-muted hover:border-calm-sage">
          <Upload size={15} /> {tx('Imagen de portada (opcional)', 'Cover image (optional)')}
          <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && upload(e.target.files[0])} />
        </label>
        <AiImageGenerator onImageGenerated={url => set('thumbnail', url)} contextHint="testimony video thumbnail" />
        <button type="button" onClick={save} disabled={busy || !form.title || !form.video_url} className={`${calmPrimary} w-full`}>{busy ? tx('Enviando…', 'Sending…') : tx('Enviar testimonio', 'Send testimony')}</button>
      </div>
    </ConnectModal>
  );
}