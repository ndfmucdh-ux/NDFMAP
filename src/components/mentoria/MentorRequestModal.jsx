import { useState } from 'react';
import NativeSelect from "@/components/ui/NativeSelect";
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ConnectModal from '@/components/conectar/ConnectModal';
import { calmInput, calmPrimary, calmSecondary } from '@/components/conectar/connectStyles';

const AREAS = ['Crecimiento Espiritual', 'Matrimonio', 'Finanzas Bíblicas', 'Liderazgo', 'Jóvenes', 'Restauración'];

/** One request = a mentorship process with this mentor + (optionally) a first meeting. */
export default function MentorRequestModal({ mentor, user, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ area: AREAS[0], goals: '', date: '', time: '' });
  const [sending, setSending] = useState(false);
  const { data: slots = [] } = useQuery({
    queryKey: ['mentor-open-slots'],
    queryFn: async () => ((await base44.functions.invoke('getPublicCalendlySlots', {})).data?.availableSlots || []).flatMap(t => t.slots || []).slice(0, 8),
    staleTime: 300000,
  });
  const mentorEmail = mentor.user_email || mentor.email;

  const submit = async () => {
    setSending(true);
    await base44.entities.MentoriaSolicitud.create({ user_name: user.full_name || 'Miembro', user_email: user.email, area: form.area, goals: form.goals, status: 'pendiente', mentor_email: mentorEmail, mentor_name: mentor.full_name });
    if (form.date && form.time) {
      await base44.entities.SolicitudMentoria.create({ mentor_id: mentor.id, mentor_name: mentor.full_name, mentor_email: mentorEmail, user_email: user.email, user_name: user.full_name || 'Miembro', date: form.date, time: form.time, notes: form.goals, status: 'pendiente' });
    }
    await base44.integrations.Core.SendEmail({ to: mentorEmail, subject: `Nueva solicitud de mentoría de ${user.full_name || user.email}`, body: `Hola ${mentor.full_name},\n\n${user.full_name || user.email} (${user.email}) desea caminar contigo en mentoría.\nÁrea: ${form.area}\nMetas: ${form.goals}\n${form.date ? `Encuentro propuesto: ${form.date} a las ${form.time}\n` : ''}\nConfirma desde la sección Mentoría de la app.` }).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['mentorship-appointments'] });
    toast.success('Tu solicitud fue enviada. Tu mentor te contactará pronto.');
    setSending(false);
    onClose();
  };

  return (
    <ConnectModal title={`Caminar con ${mentor.full_name}`} onClose={onClose}>
      <div className="space-y-4">
        <label className="block text-xs font-semibold text-calm-muted">Área de enfoque
          <NativeSelect value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} className={`${calmInput} mt-1`}>{AREAS.map(a => <option key={a}>{a}</option>)}</NativeSelect>
        </label>
        <label className="block text-xs font-semibold text-calm-muted">¿Qué te gustaría lograr?
          <textarea rows={3} value={form.goals} onChange={e => setForm({ ...form, goals: e.target.value })} placeholder="Cuéntale brevemente a tu mentor…" className={`${calmInput} mt-1 resize-none`} />
        </label>
        <div>
          <p className="text-xs font-semibold text-calm-muted">Primer encuentro (opcional)</p>
          {slots.length > 0 && (
            <div className="calm-chip-strip mt-2">
              {slots.map(s => { const d = new Date(s.start_time); const date = format(d, 'yyyy-MM-dd'); const time = format(d, 'HH:mm'); const on = form.date === date && form.time === time; return <button key={s.start_time} type="button" onClick={() => setForm({ ...form, date, time })} className={`min-h-10 rounded-full border px-4 text-xs ${on ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-bg text-calm-ink'}`}>{d.toLocaleString([], { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</button>; })}
            </div>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input type="date" aria-label="Fecha" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className={calmInput} />
            <input type="time" aria-label="Hora" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className={calmInput} />
          </div>
        </div>
        <button type="button" onClick={submit} disabled={sending || !form.goals.trim() || (!!form.date !== !!form.time)} className={`${calmPrimary} w-full`}>{sending ? 'Enviando…' : 'Enviar solicitud'}</button>
        {mentor.contact_link && <a href={mentor.contact_link} target="_blank" rel="noopener noreferrer" className={`${calmSecondary} w-full`}>Agendar en su calendario externo</a>}
      </div>
    </ConnectModal>
  );
}