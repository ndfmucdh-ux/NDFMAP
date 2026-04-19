import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Calendar, MapPin, Clock, Filter, ChevronRight, ExternalLink, Bell } from "lucide-react";
import { motion } from "framer-motion";

const CATEGORY_COLORS = {
  "Servicio Dominical": { bg: "bg-ndfm-gold/15", text: "text-ndfm-gold", border: "border-ndfm-gold/25" },
  "Estudio Bíblico": { bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-500/25" },
  "Jóvenes": { bg: "bg-cyan-500/15", text: "text-cyan-400", border: "border-cyan-500/25" },
  "Oración": { bg: "bg-purple-500/15", text: "text-purple-400", border: "border-purple-500/25" },
  "Conferencia": { bg: "bg-rose-500/15", text: "text-rose-400", border: "border-rose-500/25" },
  default: { bg: "bg-white/[0.06]", text: "text-white/60", border: "border-white/10" },
};

function categorizeEvent(title = "") {
  const t = title.toLowerCase();
  if (t.includes("dominical") || t.includes("worship") || t.includes("servicio")) return "Servicio Dominical";
  if (t.includes("estudio") || t.includes("bible") || t.includes("discipulado")) return "Estudio Bíblico";
  if (t.includes("joven") || t.includes("youth") || t.includes("youthverse")) return "Jóvenes";
  if (t.includes("oración") || t.includes("prayer") || t.includes("intercesión")) return "Oración";
  if (t.includes("conferencia") || t.includes("conference") || t.includes("congreso")) return "Conferencia";
  return "default";
}

export default function GoogleCalendarFeed() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Todos");
  const [error, setError] = useState(null);

  useEffect(() => {
    base44.functions.invoke("getGoogleCalendarEvents", {}).then(res => {
      setEvents(res.data?.events || []);
    }).catch(err => {
      setError("No se pudieron cargar los eventos del calendario.");
    }).finally(() => setLoading(false));
  }, []);

  const categories = ["Todos", ...new Set(events.map(e => categorizeEvent(e.summary)).filter(c => c !== "default"))];
  const filtered = filter === "Todos" ? events : events.filter(e => categorizeEvent(e.summary) === filter);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("es-US", { weekday: "short", day: "numeric", month: "short" });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleTimeString("es-US", { hour: "numeric", minute: "2-digit", hour12: true });
  };

  const addToCalendar = (event) => {
    const start = event.start?.dateTime || event.start?.date || "";
    const end = event.end?.dateTime || event.end?.date || "";
    const title = encodeURIComponent(event.summary || "");
    const details = encodeURIComponent(event.description || "");
    const location = encodeURIComponent(event.location || "");
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start.replace(/[-:]/g, "").split(".")[0]}/${end.replace(/[-:]/g, "").split(".")[0]}&details=${details}&location=${location}`;
    window.open(url, "_blank");
  };

  if (loading) {
    return (
      <div className="bg-[#1A1714] border border-white/[0.06] rounded-[2rem] p-8 text-center">
        <div className="w-8 h-8 border-3 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin mx-auto mb-3" />
        <p className="font-sans text-[12px] text-white/40">Cargando Google Calendar...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#1A1714] border border-white/[0.06] rounded-[2rem] p-8 text-center">
        <Calendar size={32} className="text-white/10 mx-auto mb-3" />
        <p className="font-sans text-[12px] text-white/40">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-[#1C1916] to-[#171411] border border-white/[0.08] rounded-[2rem] overflow-hidden shadow-xl">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ndfm-gold/20 to-amber-500/10 flex items-center justify-center">
            <Calendar size={18} className="text-ndfm-gold" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-white text-[16px]">Google Calendar</h3>
            <p className="font-sans text-[10px] text-white/35">{events.length} próximos eventos</p>
          </div>
        </div>

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)} className={`shrink-0 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold border transition-all ${filter === c ? "bg-ndfm-gold/15 text-ndfm-gold border-ndfm-gold/30" : "text-white/40 border-white/10 hover:border-white/20"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Events list */}
      <div className="max-h-[500px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-8 text-center">
            <Calendar size={32} className="text-white/10 mx-auto mb-3" />
            <p className="font-sans text-[12px] text-white/30">No hay eventos próximos</p>
          </div>
        ) : filtered.map((event, i) => {
          const cat = categorizeEvent(event.summary);
          const colors = CATEGORY_COLORS[cat] || CATEGORY_COLORS.default;
          const startDate = event.start?.dateTime || event.start?.date;

          return (
            <motion.div
              key={event.id || i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="px-5 py-4 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group"
            >
              <div className="flex items-start gap-3">
                {/* Date pill */}
                <div className="w-14 h-14 rounded-xl bg-white/[0.04] border border-white/[0.06] flex flex-col items-center justify-center shrink-0">
                  <span className="font-sans text-[18px] font-black text-white leading-none">{startDate ? new Date(startDate).getDate() : "?"}</span>
                  <span className="font-sans text-[8px] font-bold text-white/40 uppercase">{startDate ? new Date(startDate).toLocaleDateString("es-US", { month: "short" }) : ""}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className={`inline-block ${colors.bg} ${colors.text} border ${colors.border} font-sans text-[8px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5`}>
                        {cat === "default" ? "Evento" : cat}
                      </span>
                      <h4 className="font-serif font-bold text-white text-[14px] leading-tight truncate">{event.summary || "Sin título"}</h4>
                    </div>
                    <button onClick={() => addToCalendar(event)} className="w-8 h-8 rounded-full bg-ndfm-gold/10 flex items-center justify-center text-ndfm-gold opacity-0 group-hover:opacity-100 transition-opacity shrink-0" title="Añadir a mi calendario">
                      <Bell size={12} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    {startDate && (
                      <span className="font-sans text-[10px] text-white/35 flex items-center gap-1">
                        <Clock size={9} /> {formatTime(startDate)}
                      </span>
                    )}
                    {event.location && (
                      <span className="font-sans text-[10px] text-white/35 flex items-center gap-1 truncate max-w-[200px]">
                        <MapPin size={9} /> {event.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}