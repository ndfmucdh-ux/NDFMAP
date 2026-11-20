import { useState } from 'react';
import { base44 } from '@/api/base44Client';

const field = 'w-full rounded-xl border border-calm-line bg-calm-paper p-3 font-body text-sm text-calm-ink';

/** Form to create one flashcard. */
export default function StudyCardForm({ tx, email, onDone }) {
  const [f, setF] = useState({ front: '', back: '', ref: '' });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    await base44.entities.Flashcard.create({ ...f, user_email: email });
    setSaving(false);
    onDone();
  };
  return (
    <form onSubmit={save} className="card-soft space-y-2 p-4">
      <input value={f.ref} onChange={set('ref')} placeholder={tx('Referencia (opcional)', 'Reference (optional)')} aria-label={tx('Referencia', 'Reference')} className={field} />
      <textarea value={f.front} onChange={set('front')} required rows={2} placeholder={tx('Frente', 'Front')} aria-label={tx('Frente', 'Front')} className={field} />
      <textarea value={f.back} onChange={set('back')} required rows={3} placeholder={tx('Reverso', 'Back')} aria-label={tx('Reverso', 'Back')} className={field} />
      <div className="grid grid-cols-2 gap-2">
        <button type="submit" disabled={saving} className="btn-primary">{tx('Guardar', 'Save')}</button>
        <button type="button" onClick={onDone} className="btn-ghost">{tx('Cancelar', 'Cancel')}</button>
      </div>
    </form>
  );
}