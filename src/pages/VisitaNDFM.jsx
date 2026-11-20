import { Link } from "react-router-dom";
import { Clock, MapPin, Calendar, Heart, BookOpen, Star, Navigation, UserPlus, Compass } from "lucide-react";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import useTx from "@/components/conectar/useTx";

const ADDRESS = "1601 Arboretum Dr SE 304, Grand Rapids, MI 49546";
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;

const SERVICES = [
  { icon: Calendar, es: "Power Sundays", en: "Power Sundays", whenEs: "Domingos · 10:00 AM", whenEn: "Sundays · 10:00 AM" },
  { icon: BookOpen, es: "Dimensiones", en: "Dimensions", whenEs: "Miércoles · 7:00 PM", whenEn: "Wednesdays · 7:00 PM" },
  { icon: Heart, es: "Damas y Caballeros", en: "Women and Men", whenEs: "Primer lunes · 7:00 PM", whenEn: "First Monday · 7:00 PM" },
  { icon: Star, es: "Kingdom University", en: "Kingdom University", whenEs: "2do y 3er martes · 7:00 PM", whenEn: "2nd and 3rd Tuesday · 7:00 PM" },
];

const CTA = "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 font-body text-sm font-semibold transition-transform active:scale-[0.98]";

export default function VisitaNDFM() {
  const tx = useTx();
  return (
    <SpaceFrame image="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=70" title="Planea tu visita" titleEn="Plan your visit">
      <div className="mx-auto max-w-6xl space-y-8 px-4 pb-12 lg:px-10">
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={MAPS} target="_blank" rel="noopener noreferrer" className={`${CTA} btn-primary`}><Navigation size={17} />{tx("Cómo llegar", "Get directions")}</a>
          <Link to="/onboarding" className={`${CTA} border border-[#D9B972]/50 text-[#D9B972]`}><UserPlus size={17} />{tx("Soy nuevo", "I'm new")}</Link>
          <Link to="/virtual-tour" className={`${CTA} border border-[#D9B972]/50 text-[#D9B972]`}><Compass size={17} />{tx("Tour virtual", "Virtual tour")}</Link>
        </div>

        <section>
          <h2 className="mb-3 font-display text-2xl text-[#D9B972]">{tx("Nuestros servicios", "Our services")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {SERVICES.map(({ icon: Icon, es, en, whenEs, whenEn }) => (
              <div key={es} className="flex items-center gap-4 rounded-2xl border border-[#D9B972]/30 bg-calm-paper p-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D9B972]/40"><Icon size={20} strokeWidth={1.4} className="text-[#D9B972]" /></span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl leading-tight text-calm-ink">{tx(es, en)}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 font-body text-xs text-calm-muted"><Clock size={13} className="text-[#D9B972]" />{tx(whenEs, whenEn)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-display text-2xl text-[#D9B972]">{tx("Ubicación", "Location")}</h2>
          <div className="overflow-hidden rounded-2xl border border-[#D9B972]/30">
            <iframe title="Nación de Fe Michigan" className="h-72 w-full border-0 [filter:grayscale(1)_contrast(1.05)]" src={`https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`} allowFullScreen />
          </div>
          <p className="mt-3 flex items-start gap-2 font-body text-sm text-calm-ink"><MapPin size={16} className="mt-0.5 shrink-0 text-[#D9B972]" />{ADDRESS}</p>
        </section>
      </div>
    </SpaceFrame>
  );
}