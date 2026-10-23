import { useState } from 'react';
import NativeSelect from "@/components/ui/NativeSelect";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Pin, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import ConnectModal from '@/components/conectar/ConnectModal';
import { calmInput, calmPrimary } from '@/components/conectar/connectStyles';
import { NOTE_CATEGORIES, DEFAULT_CATEGORY } from './noteCategories';

const TOOLBAR = { toolbar: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline', 'blockquote'], [{ list: 'ordered' }, { list: 'bullet' }], ['link'], ['clean']] };

export default function NoteEditor({ note, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ title: note?.title || '', content: note?.content || '', category: note?.category || DEFAULT_CATEGORY, verse: note?.verse || '', pinned: !!note?.pinned });
  const [saving, setSaving] = useState(false);
  const done = (msg) => { queryClient.invalidateQueries({ queryKey: ['spiritual-notes'] }); toast.success(msg); onClose(); };

  const save = async () => {
    setSaving(true);
    const payload = { ...form, title: form.title.trim() || 'Sin título' };
    if (note?.id) await base44.entities.NotaEspiritual.update(note.id, payload);
    else await base44.entities.NotaEspiritual.create(payload);
    setSaving(false);
    done('Nota guardada.');
  };
  const remove = async () => {
    if (!confirm('¿Eliminar esta nota?')) return;
    await base44.entities.NotaEspiritual.delete(note.id);
    done('Nota eliminada.');
  };

  return (
    <ConnectModal title={note?.id ? 'Editar nota' : 'Nueva nota'} onClose={onClose} wide>
      <div className="space-y-3">
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título de tu nota" className="w-full border-0 bg-transparent font-heading text-2xl font-bold text-calm-ink placeholder:text-calm-line focus:outline-none" />
        <div className="grid grid-cols-2 gap-2">
          <NativeSelect aria-label="Categoría" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={calmInput}>{NOTE_CATEGORIES.map(c => <option key={c}>{c}</option>)}</NativeSelect>
          <input value={form.verse} onChange={e => setForm({ ...form, verse: e.target.value })} placeholder="Versículo (Juan 3:16)" className={calmInput} />
        </div>
        <div className="calm-quill overflow-hidden rounded-xl border border-calm-line bg-calm-bg">
          <ReactQuill theme="snow" value={form.content} onChange={content => setForm(f => ({ ...f, content }))} modules={TOOLBAR} placeholder="¿Qué te está hablando el Padre hoy?" />
        </div>
        <div className="flex items-center gap-2 pt-1">
          <button type="button" onClick={() => setForm({ ...form, pinned: !form.pinned })} aria-pressed={form.pinned} className={`flex h-11 w-11 items-center justify-center rounded-full border ${form.pinned ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line text-calm-muted'}`} aria-label="Fijar nota"><Pin size={16} /></button>
          {note?.id && <button type="button" onClick={remove} aria-label="Eliminar nota" className="flex h-11 w-11 items-center justify-center rounded-full border border-calm-line text-calm-accent"><Trash2 size={16} /></button>}
          <button type="button" onClick={save} disabled={saving} className={`${calmPrimary} ml-auto`}>{saving ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </div>
    </ConnectModal>
  );
}