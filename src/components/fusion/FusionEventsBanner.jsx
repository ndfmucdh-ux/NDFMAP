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
    <section className="px-6 lg:px-10 py-5 max-w-6xl mx-auto">
      <button type="button" onClick={() => { navigate('/calendario'); window.scrollTo(0, 0); }} className="w-full text-left rounded-2xl border border-calm-line bg-calm-sand p-6 hover:border-calm-sage transition-colors">
        <p className="font-body text-xs uppercase tracking-widest text-calm-sage mb-2">Nos encontramos pronto</p>
        <h2 className="font-display font-normal text-2xl text-calm-ink">{event.title}</h2>
        <div className="flex flex-wrap items-center gap-4 font-body text-sm text-calm-muted mt-3">
          <span className="inline-flex items-center gap-2"><Calendar size={15} />{event.date}</span>
          {event.location && <span className="inline-flex items-center gap-2"><MapPin size={15} />{event.location}</span>}
          <span className="text-calm-sage underline underline-offset-4">Ver encuentro</span>
        </div>
      </button>
    </section>
  );
}