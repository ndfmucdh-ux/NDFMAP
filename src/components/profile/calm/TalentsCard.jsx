import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import useTx from '@/components/conectar/useTx';
import ConnectModal from '@/components/conectar/ConnectModal';
import { calmInput, calmPrimary, calmSecondary } from '@/components/conectar/connectStyles';
import ProfileCard from './ProfileCard';

const AVAILABILITY = [['Domingos', 'Solo domingos', 'Sundays only'], ['Entre Semana', 'Entre semana', 'Weekdays'], ['Flexible', 'Flexible', 'Flexible']];

export default function TalentsCard({ user }) {
  const tx = useTx();
  const qc = useQueryClient();
  const key = ['profile-talent', user.email];
  const { data: talento } = useQuery({ queryKey: key, queryFn: async () => (await base44.entities.TalentoUsuario.filter({ user_email: user.email }, '-created_date', 1))[0] || null });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ talents: '', availability: '', phone: '' });

  const edit = () => {
    setForm({ talents: (talento?.talents || []).join(', '), availability: talento?.availability || '', phone: talento?.phone || '' });
    setOpen(true);
  };

  const save = async () => {
    if (!form.talents.trim()) return;
    const payload = { user_email: user.email, user_name: user.full_name, talents: form.talents.split(',').map(t => t.trim()).filter(Boolean), availability: form.availability, phone: form.phone };
    try {
      if (talento) await base44.entities.TalentoUsuario.update(talento.id, payload);
      else await base44.entities.TalentoUsuario.create(payload);
      qc.invalidateQueries({ queryKey: key });
      setOpen(false);
      toast.success(tx('¡Gracias por querer servir!', 'Thank you for wanting to serve!'));
      base44.functions.invoke('notifyInterestGroupLeaders', { talentoForm: payload }).catch(() => {});
    } catch { toast.error(tx('No se pudo guardar.', 'Could not save.')); }
  };

  return (
    <ProfileCard icon={Sparkles} title={tx('Mis talentos', 'My talents')}>
      <p className="mb-4 font-body text-sm text-calm-muted">{tx('Comparte tus dones para servir en música, cocina, tecnología, enseñanza y más.', 'Share your gifts to serve in music, hospitality, tech, teaching and more.')}</p>
      {talento?.talents?.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {talento.talents.map(t => <span key={t} className="rounded-full bg-calm-sand px-3 py-1.5 font-body text-sm text-calm-ink">{t}</span>)}
          {talento.availability && <span className="rounded-full border border-calm-line px-3 py-1.5 font-body text-sm text-calm-sage">{talento.availability}</span>}
        </div>
      )}
      <button onClick={edit} className={`${talento ? calmSecondary : calmPrimary} w-full`}>{talento ? tx('Actualizar', 'Update') : tx('Registrar mis talentos', 'Add my talents')}</button>

      {open && (
        <ConnectModal title={tx('Mis talentos y dones', 'My talents and gifts')} onClose={() => setOpen(false)}>
          <div className="space-y-4">
            <label className="block font-body text-sm text-calm-muted">{tx('Habilidades (separadas por comas)', 'Skills (comma separated)')}
              <input value={form.talents} onChange={e => setForm({ ...form, talents: e.target.value })} placeholder={tx('Música, Fotografía, Cocina…', 'Music, Photography, Cooking…')} className={`${calmInput} mt-2`} />
            </label>
            <div>
              <p className="mb-2 font-body text-sm text-calm-muted">{tx('Disponibilidad', 'Availability')}</p>
              <div className="flex flex-wrap gap-2">
                {AVAILABILITY.map(([v, es, en]) => (
                  <button key={v} type="button" onClick={() => setForm({ ...form, availability: v })}
                    className={`min-h-11 rounded-full px-4 font-body text-sm font-semibold ${form.availability === v ? 'bg-calm-sage text-calm-paper' : 'bg-calm-sand text-calm-ink'}`}>{tx(es, en)}</button>
                ))}
              </div>
            </div>
            <label className="block font-body text-sm text-calm-muted">{tx('Teléfono de contacto', 'Contact phone')}
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} type="tel" className={`${calmInput} mt-2`} />
            </label>
            <button onClick={save} disabled={!form.talents.trim()} className={`${calmPrimary} w-full`}>{tx('Guardar', 'Save')}</button>
          </div>
        </ConnectModal>
      )}
    </ProfileCard>
  );
}