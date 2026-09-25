import { useState } from 'react';
import { Send, Check } from 'lucide-react';
import { calmInput, calmPrimary, calmCard, calmEyebrow } from './connectStyles';
import useTx from './useTx';

export default function TestimonyForm({ onSubmit }) {
  const tx = useTx();
  const [form, setForm] = useState({ nombre: '', texto: '' });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const ok = await onSubmit(form);
    setBusy(false);
    if (ok) { setForm({ nombre: '', texto: '' }); setSent(true); setTimeout(() => setSent(false), 6000); }
  };
  return (
    <section className={`${calmCard} p-6 sm:p-8`}>
      <p className={calmEyebrow}>{tx('Tu historia', 'Your story')}</p>
      <h2 className="mt-2 font-display text-3xl text-calm-ink">{tx('Comparte tu testimonio', 'Share your testimony')}</h2>
      <p className="mt-2 font-body text-sm text-calm-muted">{tx('Tu historia puede transformar la vida de alguien más.', "Your story could change someone else's life.")}</p>
      <div className="mt-5 space-y-3">
        <input className={calmInput} value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder={tx('Tu nombre *', 'Your name *')} aria-label={tx('Tu nombre', 'Your name')} />
        <textarea className={`${calmInput} resize-none`} rows={4} value={form.texto} onChange={e => setForm({ ...form, texto: e.target.value })} placeholder={tx('Cuenta lo que el Padre hizo en tu vida *', 'Tell us what the Father did in your life *')} aria-label={tx('Testimonio', 'Testimony')} />
        {sent && <p role="status" className="flex items-center gap-2 font-body text-sm font-semibold text-calm-sage"><Check size={15} /> {tx('¡Gracias! Tu testimonio está pendiente de revisión pastoral.', 'Thank you! Your testimony is pending pastoral review.')}</p>}
        <button type="button" onClick={submit} disabled={!form.nombre || !form.texto || busy} className={calmPrimary}><Send size={15} /> {busy ? tx('Enviando…', 'Sending…') : tx('Compartir testimonio', 'Share testimony')}</button>
      </div>
    </section>
  );
}