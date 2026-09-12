import { useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function MinistryInterestForm({ config, identity }) {
  const [form, setForm] = useState({});
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const submit = async event => {
    event.preventDefault();
    if (status === 'saving') return;
    setStatus('saving'); setError('');
    try {
      await base44.entities.ContactMessage.create({
        type: 'contact', name: form.parentName || form.name || '', email: form.email || '', phone: form.phone || '', status: 'pending',
        message: `Interés en ${identity?.name || config.title}\n` + config.form.fields.map(field => `${field.placeholder}: ${form[field.key] || ''}`).join('\n'),
      });
      setStatus('sent');
    } catch { setError('No pudimos enviar tu solicitud. Inténtalo nuevamente.'); setStatus('idle'); }
  };
  if (status === 'sent') return <div role="status" className="rounded-2xl bg-calm-sand p-8"><h2 className="font-display text-3xl">Gracias por conectar.</h2><p className="text-calm-muted mt-3">Tu solicitud quedó registrada para que nuestro equipo pueda acompañarte.</p><button onClick={() => { setForm({}); setStatus('idle'); }} className="underline min-h-11 mt-3">Enviar otra solicitud</button></div>;
  return <form onSubmit={submit} className="rounded-2xl bg-calm-paper border border-calm-line p-6 sm:p-8 space-y-4">
    <h2 className="font-display text-3xl">Conecta con {identity?.name || config.title}</h2>
    <p className="text-sm text-calm-muted">Cuéntanos de ti. {identity?.ages && `${identity.ages}. `}Nuestro equipo recibirá tu solicitud.</p>
    {config.form.fields.map(field => <label key={field.key} className="block text-sm"><span className="block mb-2">{field.placeholder}</span><input type={field.type || 'text'} required={field.required !== false} min={field.key === 'age' ? identity?.minAge : undefined} max={field.key === 'age' ? identity?.maxAge : undefined} value={form[field.key] || ''} onChange={e => setForm({ ...form, [field.key]: e.target.value })} className="w-full min-h-12 rounded-xl border border-calm-line bg-calm-bg px-4 text-calm-ink" /></label>)}
    {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
    <button disabled={status === 'saving'} className="min-h-12 rounded-full bg-calm-sage text-calm-paper px-6 disabled:opacity-60">{status === 'saving' ? 'Enviando…' : 'Quiero conectar'}</button>
  </form>;
}