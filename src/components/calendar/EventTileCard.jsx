import { motion } from "framer-motion";
import { Clock, MapPin, Edit, Trash2, QrCode, ArrowRight } from "lucide-react";
import { parseISO } from "date-fns";
import useLongPressReveal from "@/hooks/useLongPressReveal";

const MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
const DAYS = ["DOM","LUN","MAR","MIÉ","JUE","VIE","SÁB"];

/** Event card: date block (sage), serif title, details, and a photo on the right. */
export default function EventTileCard({ ev, i, isAdmin, registering, registeredEvents, onSelect, onRegister, onEdit, onDelete, onQr }) {
  let d;
  try { d = parseISO(ev.date); } catch { d = new Date(); }
  const registered = registeredEvents.includes(ev.id);
  const editable = isAdmin && !String(ev.id).startsWith("s") && !String(ev.id).startsWith("breeze_");
  const tools = useLongPressReveal(editable);

  return (
    <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.05, duration: 0.4 }}
      {...tools.bind}
      onClick={() => { if (!tools.consumed()) onSelect(ev); }}
      className="group card-soft relative flex min-w-0 cursor-pointer flex-row items-start gap-3 overflow-hidden p-3">
      <div className="flex min-w-0 flex-1 gap-4">
      <div className="flex w-16 shrink-0 flex-col items-center self-start overflow-hidden rounded-xl border border-[#D9B972]/40 bg-calm-sand text-center">
        <p className="w-full bg-[#D9B972] py-1 font-body text-[10px] font-semibold uppercase tracking-widest text-[#1c1a18]">{DAYS[d.getDay()]}</p>
        <p className="pt-1.5 font-display text-3xl font-medium leading-none text-calm-ink">{d.getDate()}</p>
        <p className="pb-1.5 pt-1 font-body text-[10px] font-semibold uppercase tracking-widest text-calm-muted">{MONTHS[d.getMonth()]}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-sage">{ev.category || "Evento"}</p>
        <h3 className="mt-1 font-display text-xl font-medium normal-case leading-tight tracking-normal text-calm-ink">{ev.title}</h3>
        {ev.description && <p className="mt-1 line-clamp-1 font-body text-sm leading-relaxed text-calm-muted">{ev.description}</p>}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-body text-[13px] text-calm-muted">
          {ev.time && <span className="flex items-center gap-1.5"><Clock size={14} className="text-calm-sage" />{ev.time}</span>}
          {ev.location && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-calm-sage" />{ev.location}</span>}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); onRegister(ev); }} disabled={registering === ev.id || registered}
            className={`${registered ? "btn-secondary" : "btn-primary"} !min-h-11 !px-5 !text-[13px]`}>
            {registering === ev.id ? "..." : registered ? "✓ Registrado" : <>Registrarme <ArrowRight size={14} /></>}
          </button>
          <button aria-label="QR Check-In" title="QR Check-In" onClick={(e) => { e.stopPropagation(); onQr(ev); }} className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand hover:text-calm-sage"><QrCode size={16} /></button>
          {tools.show && <>
            <button aria-label="Editar evento" onClick={(e) => { e.stopPropagation(); onEdit(ev); }} className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand hover:text-calm-sage"><Edit size={16} /></button>
            <button aria-label="Eliminar evento" onClick={(e) => { e.stopPropagation(); onDelete(ev.id); }} className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-red-600 hover:bg-calm-sand"><Trash2 size={16} /></button>
          </>}
        </div>
      </div>
      </div>
      {(ev.image_url || ev.image) && <img src={ev.image_url || ev.image} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-xl object-cover [filter:grayscale(1)_contrast(1.05)]" />}
    </motion.article>
  );
}