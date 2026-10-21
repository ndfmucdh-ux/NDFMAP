import { CalendarPlus, Download } from 'lucide-react';
import { calmCard, calmSecondary } from '@/components/conectar/connectStyles';
import { sessionRange, googleCalendarUrl, downloadIcs } from '@/components/mentoria/calendarLinks';

const STATUS = { pendiente: 'Pendiente', confirmada: 'Confirmado', completada: 'Completado', cancelada: 'Cancelado' };

export default function AppointmentCard({ item, isMentor, onStatus }) {
  const range = item.status !== 'cancelada' ? sessionRange(item.date, item.time) : null;
  const other = isMentor ? item.user_name : item.mentor_name;
  const event = range && { id: item.id, title: `Mentoría con ${other}`, details: item.notes, ...range };
  const when = range ? range.start.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : `${item.date || ''} ${item.time || ''}`;
  return (
    <article className={`${calmCard} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-calm-muted">{isMentor ? 'Te solicitó' : 'Con'}</p>
          <h3 className="font-heading text-lg font-bold text-calm-ink">{other}</h3>
        </div>
        <span className="rounded-full bg-calm-sand px-3 py-1 text-[11px] font-semibold text-calm-sage">{STATUS[item.status] || item.status}</span>
      </div>
      <p className="mt-2 text-sm capitalize text-calm-ink">{when}</p>
      {item.notes && <p className="mt-2 line-clamp-2 text-sm text-calm-muted">{item.notes}</p>}
      {isMentor && item.status === 'pendiente' && (
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => onStatus('confirmada')} className="min-h-10 flex-1 rounded-full bg-calm-sage text-sm font-semibold text-calm-paper">Confirmar</button>
          <button type="button" onClick={() => onStatus('cancelada')} className="min-h-10 flex-1 rounded-full border border-calm-line text-sm text-calm-ink">Declinar</button>
        </div>
      )}
      {event && (
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={`${calmSecondary} !px-4 !py-2 text-xs`}><CalendarPlus size={14} /> Google Calendar</a>
          <button type="button" onClick={() => downloadIcs(event)} className={`${calmSecondary} !px-4 !py-2 text-xs`}><Download size={14} /> Apple / Outlook</button>
        </div>
      )}
    </article>
  );
}