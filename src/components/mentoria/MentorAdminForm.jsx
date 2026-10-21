import { useState } from 'react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import ConnectModal from '@/components/conectar/ConnectModal';
import AiImageGenerator from '@/components/AiImageGenerator';
import { calmInput, calmPrimary } from '@/components/conectar/connectStyles';

const EMPTY = { full_name: '', email: '', bio: '', specialties: '', availability: '', contact_link: '', avatar_url: '' };

export default function MentorAdminForm({ mentor, onClose, onSaved }) {
  const [form, setForm] = useState(mentor ? { ...EMPTY, ...mentor, email: mentor.user_email || mentor.email || '' } : EMPTY);
  const [saving, setSaving] = useState(false);
  const field = (key, placeholder, type = 'text') => <input type={type} value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} className={calmInput} />;

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSaving(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    setForm(f => ({ ...f, avatar_url: file_url }));
    setSaving(false);
  };

  const save = async () => {
    setSaving(true);
    const { id, ...rest } = form;
    const payload = { full_name: rest.full_name, email: rest.email, user_email: rest.email, bio: rest.bio, specialties: rest.specialties, availability: rest.availability, contact_link: rest.contact_link, avatar_url: rest.avatar_url };
    if (id) await base44.entities.MentorPerfil.update(id, payload);
    else await base44.entities.MentorPerfil.create(payload);
    toast.success('Mentor guardado.');
    setSaving(false);
    onSaved();
  };

  return (
    <ConnectModal title={form.id ? 'Editar mentor' : 'Añadir mentor'} onClose={onClose}>
      <div className="space-y-3">
        {field('full_name', 'Nombre completo *')}
        {field('email', 'Correo electrónico *', 'email')}
        {field('specialties', 'Especialidades (ej: Matrimonios, Jóvenes)')}
        {field('availability', 'Disponibilidad (ej: Lunes a jueves, 5–8 pm)')}
        <textarea rows={3} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Presentación corta…" className={`${calmInput} resize-none`} />
        {field('contact_link', 'Enlace de agendamiento externo (opcional)')}
        <label className="block text-xs font-semibold text-calm-muted">Foto de perfil
          <input type="file" accept="image/*" onChange={upload} className="mt-1 block w-full text-xs" />
        </label>
        {form.avatar_url && <img src={form.avatar_url} alt="Vista previa" className="h-16 w-16 rounded-full object-cover" />}
        <AiImageGenerator onImageGenerated={url => setForm(f => ({ ...f, avatar_url: url }))} contextHint="professional portrait photo of a church mentor" />
        <button type="button" onClick={save} disabled={saving || !form.full_name || !form.email} className={`${calmPrimary} w-full`}>{saving ? 'Guardando…' : 'Guardar mentor'}</button>
      </div>
    </ConnectModal>
  );
}