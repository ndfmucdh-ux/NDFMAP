import { parseISO } from "date-fns";
import { QrCode } from "lucide-react";

const ES_MONTHS_SHORT = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

export default function EventCard({ ev, onClick, onQr, onEdit, onDelete, isAdmin }) {
  const isStatic = ev.id?.toString().startsWith("s");
  
  return (
    <div
      onClick={() => onClick?.(ev)}
      className="cursor-pointer bg-white/[0.03] backdrop-blur-sm border border-white/[0.06] rounded-2xl overflow-hidden group hover:border-ndfm-gold/30 hover:shadow-[0_8px_40px_rgba(209,171,92,0.08)] transition-all duration-500"
    >
      <div className="relative h-[180px] overflow-hidden">
        <img
          src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"}
          alt={ev.title}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-ndfm-dark/40 to-transparent" />
        <span className="absolute top-4 left-4 bg-ndfm-gold/90 text-ndfm-dark font-sans text-[9px] font-bold tracking-[1.5px] uppercase px-3 py-1.5 rounded-full backdrop-blur-sm">
          {ev.category}
        </span>
        {onQr && (
          <button
            onClick={(e) => { e.stopPropagation(); onQr(ev); }}
            className="absolute top-4 right-4 p-2 bg-black/30 hover:bg-ndfm-gold text-white hover:text-ndfm-dark rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
          >
            <QrCode size={14} />
          </button>
        )}
      </div>

      <div className="p-6">
        <div className="flex gap-4 items-start">
          <div className="flex-shrink-0 text-center w-14 bg-ndfm-gold/8 border border-ndfm-gold/15 rounded-xl py-2.5">
            <span className="block font-sans font-black text-ndfm-gold text-[22px] leading-none">
              {ev.date ? parseISO(ev.date).getDate() : "—"}
            </span>
            <span className="font-sans text-[8px] font-bold tracking-[1.5px] text-white/40 uppercase mt-1 block">
              {ev.date ? ES_MONTHS_SHORT[parseISO(ev.date).getMonth()] : ""}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-serif font-bold text-white text-[16px] mb-2 line-clamp-2 group-hover:text-ndfm-gold-light transition-colors duration-300">
              {ev.title}
            </h4>
            <p className="font-sans text-[11px] text-white/40">{ev.time}</p>
            {ev.location && (
              <p className="font-sans text-[10px] text-white/30 mt-1.5 truncate">📍 {ev.location}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/[0.04]">
          <a
            href={`/registro-eventos?evento=${encodeURIComponent(ev.title)}`}
            onClick={(e) => e.stopPropagation()}
            className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light transition-colors"
          >
            Registrarme →
          </a>
          {isAdmin && !isStatic && (
            <div className="flex items-center gap-3">
              <button onClick={(e) => { e.stopPropagation(); onEdit?.(ev); }} className="text-white/25 hover:text-ndfm-gold transition-colors font-sans text-[10px] font-bold">Editar</button>
              <button onClick={(e) => { e.stopPropagation(); onDelete?.(ev.id); }} className="text-white/25 hover:text-red-400 transition-colors font-sans text-[10px] font-bold">Eliminar</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}