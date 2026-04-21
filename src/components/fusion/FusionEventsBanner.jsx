import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { Zap, Calendar, MapPin } from "lucide-react";

export default function FusionEventsBanner() {
  const [event, setEvent] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    base44.entities.FusionEvent.filter({ status: "published" }, "date", 10).then(all => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const threeDaysOut = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

      // Find closest upcoming event that is > today and <= 3 days from now
      const upcoming = all
        .filter(e => {
          const d = new Date(e.date + "T00:00:00");
          return d > today && d <= threeDaysOut;
        })
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      setEvent(upcoming.length > 0 ? upcoming[0] : null);
    }).catch(() => {});
  }, []);

  if (!event) return null;

  return (
    <section className="py-3 lg:py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div
        onClick={() => { navigate("/calendario"); window.scrollTo(0, 0); }}
        className="relative bg-gradient-to-r from-purple-500/10 via-ndfm-surface to-violet-500/10 border border-purple-500/20 rounded-2xl p-5 cursor-pointer group hover:border-purple-500/40 transition-all overflow-hidden"
      >
        <div className="absolute top-0 right-0 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[10px] px-3 py-1 rounded-bl-xl">
          ×{event.xp_multiplier || 2} XP
        </div>
        <div className="flex items-center gap-1.5 mb-2">
          <Zap size={14} className="text-purple-400" />
          <span className="font-sans text-[9px] font-bold text-purple-400 uppercase tracking-wider">EVENTO FUSIÓN — PRÓXIMO</span>
        </div>
        <h3 className="font-serif font-bold text-white text-[17px] group-hover:text-ndfm-gold transition-colors mb-1">{event.title}</h3>
        <div className="flex flex-wrap gap-1 mb-2">
          {(event.ministries || []).map((m, i) => (
            <span key={i} className="bg-purple-500/15 text-purple-300 px-2 py-0.5 rounded-full font-sans text-[9px] font-bold">{m}</span>
          ))}
        </div>
        <div className="flex items-center gap-4 font-sans text-[10px] text-white/35">
          <span className="flex items-center gap-1"><Calendar size={10} /> {event.date}</span>
          {event.location && <span className="flex items-center gap-1"><MapPin size={10} /> {event.location}</span>}
        </div>
      </div>
    </section>
  );
}