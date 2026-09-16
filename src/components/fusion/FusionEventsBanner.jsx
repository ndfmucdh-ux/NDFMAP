import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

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
    <section className="border-y border-calm-line bg-calm-paper/40">
      <button type="button" onClick={() => { navigate('/calendario'); window.scrollTo(0, 0); }} className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-10 gap-y-3 px-5 py-6 text-left sm:px-8 lg:px-10 hover:bg-calm-paper/60 transition-colors">
        <h2 className="font-heading text-2xl font-bold text-calm-ink">Nos encontramos pronto</h2>
        <div className="min-w-0 flex-1 font-body">
          <p className="truncate text-sm font-semibold text-calm-ink">{event.title}</p>
          <p className="mt-0.5 truncate text-xs text-calm-muted">{[event.date, event.location && `Lugar: ${event.location}`].filter(Boolean).join(' · ')}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 font-body text-sm text-calm-ink underline decoration-calm-line underline-offset-4">Ver encuentro <ArrowUpRight size={15} /></span>
      </button>
    </section>
  );
}