import { motion } from "framer-motion";
import { Clock, MapPin, Edit, Trash2, QrCode, Check, Plus } from "lucide-react";
import { parseISO } from "date-fns";
import useLongPressReveal from "@/hooks/useLongPressReveal";

const MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
const DAYS = ["DOM","LUN","MAR","MIÉ","JUE","VIE","SÁB"];
const PILL = "inline-flex items-center gap-1 rounded-full border border-[#D9B972]/40 px-2 py-0.5 font-body text-[11px] text-calm-muted";

/** Compact event card: big black-and-white photo with a date chip and a round register button, then a pill row. */
export default function EventTileCard({ ev, i, isAdmin, registering, registeredEvents, onSelect, onRegister, onEdit, onDelete, onQr }) {
  let d;
  try { d = parseISO(ev.date); } catch { d = new Date(); }
  const registered = registeredEvents.includes(ev.id);
  const id = String(ev.id);
  const editable = isAdmin && !id.startsWith("s") && !id.startsWith("breeze_") && !id.startsWith("ps_");
  const tools = useLongPressReveal(editable);
  const image = ev.image_url || ev.image;

  return (
    <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04, duration: 0.3 }}
      {...tools.bind}
      onClick={() => { if (!tools.consumed()) onSelect(ev); }}
      className="gold-glow group relative min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-calm-line bg-calm-paper">
      <div className="relative h-44 bg-calm-slate">
        {image && <img src={image} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover [filter:grayscale(1)_contrast(1.08)_brightness(0.85)]" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
        <div className="absolute left-3 top-3 overflow-hidden rounded-lg border border-[#D9B972]/50 bg-black/55 text-center backdrop-blur">
          <p className="bg-[#D9B972] px-2.5 py-0.5 font-body text-[9px] font-semibold uppercase tracking-widest text-[#1c1a18]">{DAYS[d.getDay()]}</p>
          <p className="px-2.5 pt-0.5 font-display text-xl font-medium leading-none text-[#FAF5EB]">{d.getDate()}</p>
          <p className="px-2.5 pb-1 font-body text-[9px] font-semibold uppercase tracking-widest text-[#E8E0D0]">{MONTHS[d.getMonth()]}</p>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onRegister(ev); }} disabled={registering === ev.id || registered}
          aria-label={registered ? "Registrado" : "Registrarme"} title={registered ? "Registrado" : "Registrarme"}
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#D9B972] text-[#1c1a18] shadow-lg disabled:opacity-90">
          {registering === ev.id ? <span className="text-xs">…</span> : registered ? <Check size={20} /> : <Plus size={22} />}
        </button>
      </div>
      <div className="p-3">
        <p className="font-body text-[10px] font-semibold uppercase tracking-widest text-[#D9B972]">{ev.category || "Evento"}</p>
        <h3 className="mt-0.5 font-display text-lg font-medium normal-case leading-tight tracking-normal text-calm-ink">{ev.title}</h3>
        {ev.description && <p className="mt-0.5 line-clamp-1 font-body text-xs text-calm-muted">{ev.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {ev.time && <span className={PILL}><Clock size={12} style={{ color: '#D9B972' }} />{ev.time}</span>}
          {ev.location && <span className={`${PILL} max-w-[11rem]`}><MapPin size={12} className="shrink-0" style={{ color: '#D9B972' }} /><span className="truncate">{ev.location}</span></span>}
          <button aria-label="QR Check-In" title="QR Check-In" onClick={(e) => { e.stopPropagation(); onQr(ev); }} className={PILL}><QrCode size={12} style={{ color: '#D9B972' }} />QR</button>
        </div>
        {tools.show && (
          <div className="mt-2 flex gap-1 border-t border-calm-line pt-1">
            <button aria-label="Editar evento" onClick={(e) => { e.stopPropagation(); tools.hide(); onEdit(ev); }} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:text-[#D9B972]"><Edit size={16} /></button>
            <button aria-label="Eliminar evento" onClick={(e) => { e.stopPropagation(); tools.hide(); onDelete(ev.id); }} className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"><Trash2 size={16} /></button>
          </div>
        )}
      </div>
    </motion.article>
  );
}