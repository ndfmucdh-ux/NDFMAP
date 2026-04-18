import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Calendar, Clock, MapPin, ExternalLink, Loader2, CalendarPlus, Check, Video, ChevronDown, ChevronRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

export default function BookingPanel({ user }) {
  const [calendlyData, setCalendlyData] = useState(null);
  const [googleEvents, setGoogleEvents] = useState([]);
  const [breezeEvents, setBreezeEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingType, setBookingType] = useState("mentoria");
  const [bookingNotes, setBookingNotes] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [myBookings, setMyBookings] = useState([]);
  const [expandedSection, setExpandedSection] = useState("book");

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    const results = await Promise.allSettled([
      base44.functions.invoke("getCalendlySlots", {}),
      base44.functions.invoke("getGoogleCalendarEvents", {}),
      base44.functions.invoke("fetchBreezeCalendar", {}),
      base44.entities.CitaMentoria.filter({ user_email: user.email }, "-created_date", 20),
    ]);
    if (results[0].status === "fulfilled") setCalendlyData(results[0].value.data);
    if (results[1].status === "fulfilled") setGoogleEvents(results[1].value.data?.events || []);
    if (results[2].status === "fulfilled") setBreezeEvents(results[2].value.data?.events || []);
    if (results[3].status === "fulfilled") setMyBookings(results[3].value);
    setLoading(false);
  };

  const handleBookViaCalendly = (et) => {
    window.open(et.scheduling_url, "_blank");
  };

  const handleBookDirect = async () => {
    if (!selectedSlot) return;
    setBooking(true);
    const startTime = selectedSlot;
    const endTime = new Date(new Date(startTime).getTime() + 60 * 60 * 1000).toISOString();
    const typeLabels = { mentoria: "Mentoría", consejeria_pastoral: "Consejería Pastoral", oracion: "Oración", general: "Cita General" };

    await base44.functions.invoke("createCalendarBooking", {
      title: `${typeLabels[bookingType]} — ${user.full_name || user.email}`,
      description: bookingNotes || `Cita de ${typeLabels[bookingType].toLowerCase()} solicitada por ${user.full_name || user.email}`,
      start_time: startTime,
      end_time: endTime,
      type: bookingType,
    });

    setBooking(false);
    setBookingDone(true);
    setSelectedSlot(null);
    setBookingNotes("");
    loadAll();
    setTimeout(() => setBookingDone(false), 3000);
  };

  // Group Calendly slots by date
  const slotsByDate = {};
  if (calendlyData?.availableSlots) {
    Object.values(calendlyData.availableSlots).forEach(slots => {
      slots.forEach(s => {
        if (s.status !== "available") return;
        const dateKey = s.start.split("T")[0];
        if (!slotsByDate[dateKey]) slotsByDate[dateKey] = [];
        if (!slotsByDate[dateKey].find(x => x === s.start)) slotsByDate[dateKey].push(s.start);
      });
    });
  }

  // Merge all calendar events for the unified view
  const allCalendarEvents = [
    ...googleEvents.map(e => ({ ...e, source: "google" })),
    ...breezeEvents.map(e => ({ ...e, source: "tithely", start: e.date + (e.time ? "T" + e.time : "") })),
  ].sort((a, b) => (a.start || "").localeCompare(b.start || "")).slice(0, 15);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 size={24} className="text-ndfm-gold animate-spin mb-3" />
        <p className="font-sans text-[12px] text-white/40">Cargando calendarios...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Book Appointment Section */}
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl overflow-hidden">
        <button onClick={() => setExpandedSection(expandedSection === "book" ? "" : "book")}
          className="w-full flex items-center justify-between p-4">
          <h3 className="font-sans text-[12px] font-bold text-ndfm-gold uppercase tracking-[2px] flex items-center gap-2">
            <CalendarPlus size={14} /> Reservar Cita
          </h3>
          <ChevronDown size={16} className={`text-white/30 transition-transform ${expandedSection === "book" ? "rotate-180" : ""}`} />
        </button>

        {expandedSection === "book" && (
          <div className="px-4 pb-4 space-y-4">
            {/* Type Selection */}
            <div>
              <label className="font-sans text-[10px] text-white/40 uppercase tracking-wider mb-2 block">Tipo de Cita</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: "mentoria", label: "Mentoría" },
                  { val: "consejeria_pastoral", label: "Consejería Pastoral" },
                  { val: "oracion", label: "Sesión de Oración" },
                  { val: "general", label: "Cita General" },
                ].map(t => (
                  <button key={t.val} onClick={() => setBookingType(t.val)}
                    className={`px-3 py-2 rounded-xl font-sans text-[11px] font-bold transition-all border ${bookingType === t.val ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/3 text-white/50 border-white/8"}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Calendly Event Types */}
            {calendlyData?.eventTypes?.length > 0 && (
              <div>
                <label className="font-sans text-[10px] text-white/40 uppercase tracking-wider mb-2 block">Reservar via Calendly</label>
                <div className="space-y-2">
                  {calendlyData.eventTypes.map(et => (
                    <button key={et.uri} onClick={() => handleBookViaCalendly(et)}
                      className="w-full flex items-center gap-3 bg-white/3 border border-white/8 rounded-xl p-3 hover:border-ndfm-gold/30 transition-all text-left">
                      <div className="w-2 h-8 rounded-full" style={{ backgroundColor: et.color || "#D1AB5C" }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-[12px] font-bold text-white truncate">{et.name}</p>
                        <p className="font-sans text-[10px] text-white/30">{et.duration} min</p>
                      </div>
                      <ExternalLink size={14} className="text-ndfm-gold shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Direct Booking from Available Slots */}
            {Object.keys(slotsByDate).length > 0 && (
              <div>
                <label className="font-sans text-[10px] text-white/40 uppercase tracking-wider mb-2 block">Horarios Disponibles (próximos 7 días)</label>
                <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                  {Object.entries(slotsByDate).slice(0, 5).map(([date, slots]) => (
                    <div key={date}>
                      <p className="font-sans text-[11px] font-bold text-white/60 mb-1.5 capitalize">
                        {format(parseISO(date), "EEEE d MMM", { locale: es })}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {slots.slice(0, 8).map(slot => {
                          const isSelected = selectedSlot === slot;
                          const time = format(parseISO(slot), "h:mm a");
                          return (
                            <button key={slot} onClick={() => setSelectedSlot(isSelected ? null : slot)}
                              className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold transition-all border ${isSelected ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/3 text-white/50 border-white/8 hover:border-ndfm-gold/30"}`}>
                              <Clock size={10} className="inline mr-1" />{time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            <textarea value={bookingNotes} onChange={e => setBookingNotes(e.target.value)}
              placeholder="Notas o motivo de la cita (opcional)..."
              className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2.5 text-[12px] text-white font-sans focus:border-ndfm-gold outline-none resize-none" rows={2} />

            {/* Book Button */}
            {selectedSlot && (
              <button onClick={handleBookDirect} disabled={booking}
                className="w-full py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl shadow-gold hover:bg-ndfm-gold-light disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                {booking ? <Loader2 size={14} className="animate-spin" /> : bookingDone ? <><Check size={14} /> ¡Reservado!</> : <><CalendarPlus size={14} /> Reservar en Google Calendar</>}
              </button>
            )}
          </div>
        )}
      </div>

      {/* My Bookings */}
      {myBookings.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
          <button onClick={() => setExpandedSection(expandedSection === "mine" ? "" : "mine")}
            className="w-full flex items-center justify-between p-4">
            <h3 className="font-sans text-[12px] font-bold text-ndfm-gold uppercase tracking-[2px] flex items-center gap-2">
              <Calendar size={14} /> Mis Citas ({myBookings.length})
            </h3>
            <ChevronDown size={16} className={`text-white/30 transition-transform ${expandedSection === "mine" ? "rotate-180" : ""}`} />
          </button>
          {expandedSection === "mine" && (
            <div className="px-4 pb-4 space-y-2">
              {myBookings.map(b => (
                <div key={b.id} className={`bg-white/3 border rounded-xl p-3 ${b.status === "confirmada" ? "border-green-500/20" : b.status === "cancelada" ? "border-red-500/20" : "border-white/8"}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase">{b.type?.replace(/_/g, " ") || "Cita"}</span>
                    <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${b.status === "confirmada" ? "bg-green-500/20 text-green-400" : b.status === "completada" ? "bg-white/10 text-white/40" : "bg-yellow-500/20 text-yellow-400"}`}>{b.status}</span>
                  </div>
                  <div className="flex items-center gap-3 font-sans text-[11px] text-white/50">
                    <span className="flex items-center gap-1"><Calendar size={10} className="text-ndfm-gold" />{b.date}</span>
                    {b.time && <span className="flex items-center gap-1"><Clock size={10} className="text-ndfm-gold" />{b.time}</span>}
                  </div>
                  {b.notes && <p className="font-sans text-[10px] text-white/30 mt-1 line-clamp-1">{b.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Unified Calendar View */}
      {allCalendarEvents.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
          <button onClick={() => setExpandedSection(expandedSection === "all" ? "" : "all")}
            className="w-full flex items-center justify-between p-4">
            <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-[2px] flex items-center gap-2">
              <Calendar size={14} /> Calendario Unificado
            </h3>
            <ChevronDown size={16} className={`text-white/30 transition-transform ${expandedSection === "all" ? "rotate-180" : ""}`} />
          </button>
          {expandedSection === "all" && (
            <div className="px-4 pb-4 space-y-2 max-h-[300px] overflow-y-auto">
              {allCalendarEvents.map((e, i) => {
                const isGoogle = e.source === "google";
                let dateLabel = "";
                try { dateLabel = format(parseISO(e.start), "d MMM · h:mm a", { locale: es }); } catch { dateLabel = e.date || e.start || ""; }
                return (
                  <div key={i} className="flex items-center gap-3 bg-white/3 border border-white/6 rounded-xl p-3">
                    <div className={`w-1.5 h-8 rounded-full shrink-0 ${isGoogle ? "bg-blue-500" : "bg-emerald-500"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-[12px] font-bold text-white truncate">{e.title}</p>
                      <p className="font-sans text-[10px] text-white/30">{dateLabel}</p>
                    </div>
                    <span className={`font-sans text-[8px] font-bold px-1.5 py-0.5 rounded-full ${isGoogle ? "bg-blue-500/20 text-blue-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                      {isGoogle ? "Google" : "Tithe.ly"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}