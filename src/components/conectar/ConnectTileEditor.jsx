import { useState } from 'react';
import NativeSelect from "@/components/ui/NativeSelect";
import { Upload, Save } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import AiImageGenerator from '@/components/AiImageGenerator';
import ConnectModal from './ConnectModal';
import { CONNECT_GROUPS } from './connectSections';
import { calmInput, calmPrimary } from './connectStyles';
import useTx from './useTx';

export default function ConnectTileEditor({ tile, onSave, onClose }) {
  const tx = useTx();
  const [form, setForm] = useState(tile);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const upload = async (file) => { const { file_url } = await base44.integrations.Core.UploadFile({ file }); set('image', file_url); };
  const save = async () => { setSaving(true); await onSave(form); setSaving(false); };
  return (
    <ConnectModal title={tile.href ? tx('Editar sección', 'Edit section') : tx('Añadir sección', 'Add section')} onClose={onClose}>
      <div className="space-y-3">
        <input className={calmInput} value={form.label || ''} onChange={e => set('label', e.target.value)} placeholder={tx('Nombre (español) *', 'Name (Spanish) *')} />
        <input className={calmInput} value={form.label_en || ''} onChange={e => set('label_en', e.target.value)} placeholder={tx('Nombre (inglés)', 'Name (English)')} />
        <textarea className={calmInput} rows={2} value={form.desc || ''} onChange={e => set('desc', e.target.value)} placeholder={tx('Descripción (español)', 'Description (Spanish)')} />
        <textarea className={calmInput} rows={2} value={form.desc_en || ''} onChange={e => set('desc_en', e.target.value)} placeholder={tx('Descripción (inglés)', 'Description (English)')} />
        <input className={calmInput} value={form.href || ''} onChange={e => set('href', e.target.value)} placeholder="/chat" />
        <NativeSelect className={calmInput} value={form.group || 'belong'} onChange={e => set('group', e.target.value)}>
          {CONNECT_GROUPS.map(g => <option key={g.id} value={g.id}>{tx(g.label, g.label_en)}</option>)}
        </NativeSelect>
        {form.image && <img src={form.image} alt="" className="h-28 w-full rounded-xl object-cover" />}
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-calm-line font-body text-sm text-calm-muted hover:border-calm-sage">
          <Upload size={15} /> {tx('Subir imagen', 'Upload image')}
          <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && upload(e.target.files[0])} />
        </label>
        <AiImageGenerator onImageGenerated={url => set('image', url)} contextHint="church community tile photo" />
        <button type="button" onClick={save} disabled={saving || !form.label || !form.href} className={`${calmPrimary} w-full`}><Save size={15} /> {saving ? tx('Guardando…', 'Saving…') : tx('Guardar', 'Save')}</button>
      </div>
    </ConnectModal>
  );
}