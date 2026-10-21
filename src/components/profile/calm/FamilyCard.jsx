import { useState } from 'react';
import { Users, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import useTx from '@/components/conectar/useTx';
import { calmInput, calmPrimary } from '@/components/conectar/connectStyles';
import ProfileCard from './ProfileCard';

export default function FamilyCard({ email }) {
  const tx = useTx();
  const qc = useQueryClient();
  const key = ['profile-family', email];
  const { data: family = [] } = useQuery({ queryKey: key, queryFn: () => base44.entities.MiembroFamilia.filter({ adult_email: email }, '-created_date', 50) });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', allergies: '' });
  const [saving, setSaving] = useState(false);

  const add = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await base44.entities.MiembroFamilia.create({ ...form, adult_email: email });
      qc.invalidateQueries({ queryKey: key });
      setForm({ name: '', allergies: '' });
      setOpen(false);
      toast.success(tx('Miembro añadido.', 'Member added.'));
    } catch { toast.error(tx('No se pudo añadir el miembro.', 'Could not add the member.')); }
    setSaving(false);
  };

  const remove = async (id) => {
    if (!confirm(tx('¿Eliminar este miembro?', 'Remove this member?'))) return;
    try {
      await base44.entities.MiembroFamilia.delete(id);
      qc.invalidateQueries({ queryKey: key });
    } catch { toast.error(tx('No se pudo eliminar.', 'Could not remove.')); }
  };

  return (
    <ProfileCard icon={Users} title={tx('Mi familia', 'My family')}
      action={<button onClick={() => setOpen(!open)} aria-label={tx('Añadir', 'Add')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-sage">{open ? <X size={16} /> : <Plus size={16} />}</button>}>
      {open && (
        <div className="mb-4 space-y-2 rounded-2xl bg-calm-bg p-4">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder={tx('Nombre completo', 'Full name')} className={calmInput} />
          <input value={form.allergies} onChange={e => setForm({ ...form, allergies: e.target.value })} placeholder={tx('Alergias (opcional)', 'Allergies (optional)')} className={calmInput} />
          <button onClick={add} disabled={!form.name.trim() || saving} className={`${calmPrimary} w-full`}>{tx('Guardar', 'Save')}</button>
        </div>
      )}
      {family.length === 0 && !open ? (
        <p className="rounded-2xl bg-calm-bg p-5 text-center font-body text-sm text-calm-muted">{tx('Registra a tus niños para el check-in de Kids.', 'Add your children for Kids check-in.')}</p>
      ) : (
        <ul className="space-y-2">
          {family.map(k => (
            <li key={k.id} className="flex items-center gap-3 rounded-2xl border border-calm-line bg-calm-bg py-2 pl-4 pr-2">
              <div className="min-w-0 flex-1">
                <p className="font-body text-[15px] font-semibold text-calm-ink">{k.name}</p>
                {k.allergies && <p className="font-body text-xs text-calm-muted">{tx('Alergias', 'Allergies')}: {k.allergies}</p>}
              </div>
              <button onClick={() => remove(k.id)} aria-label={tx('Eliminar', 'Remove')} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:text-destructive"><X size={16} /></button>
            </li>
          ))}
        </ul>
      )}
    </ProfileCard>
  );
}