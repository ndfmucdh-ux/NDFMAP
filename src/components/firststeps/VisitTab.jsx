import { Link } from "react-router-dom";
import { Clock, MapPin, Calendar, Heart, BookOpen, Star, Navigation, Compass, Map, HeartHandshake } from "lucide-react";
import useTx from "@/components/conectar/useTx";
import StepCard from "@/components/firststeps/StepCard";
import ContactForm from "@/components/firststeps/ContactForm";

const ADDRESS = "1601 Arboretum Dr SE 304, Grand Rapids, MI 49546";
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;
const GOLD_BORDER = { borderColor: "rgba(217,185,114,0.35)" };

const SERVICES = [
  { icon: Calendar, es: "Power Sundays", en: "Power Sundays", whenEs: "Domingos · 10:00 AM", whenEn: "Sundays · 10:00 AM" },
  { icon: BookOpen, es: "Dimensiones", en: "Dimensions", whenEs: "Miércoles · 7:00 PM", whenEn: "Wednesdays · 7:00 PM" },
  { icon: Heart, es: "Damas y Caballeros", en: "Women and Men", whenEs: "Primer lunes · 7:00 PM", whenEn: "First Monday · 7:00 PM" },
  { icon: Star, es: "Kingdom University", en: "Kingdom University", whenEs: "2do y 3er martes · 7:00 PM", whenEn: "2nd and 3rd Tuesday · 7:00 PM" },
];
const CTA = "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 font-body text-sm font-semibold";

const H2 = "mb-3 font-display text-2xl text-[#D9B972]";

export default function VisitTab() {
  const tx = useTx();
  const steps = [
    { icon: Map, title: tx("Visítanos", "Visit us"), desc: tx("Ven un domingo y conoce la familia. Sin compromisos.", "Come on a Sunday and meet the family. No pressure."), action: tx("Ver horarios", "See schedule"), to: "/calendario" },
    { icon: Compass, title: tx("Clase de bienvenida", "Welcome class"), desc: tx("Conoce la visión, los valores y el corazón de nuestra casa.", "Learn the vision, values and heart of our church."), action: tx("Inscribirme", "Register"), to: "/primeros-pasos?area=clase" },
    { icon: HeartHandshake, title: tx("Únete a una Casa de Vida", "Join a Life Group"), desc: tx("Crece en fe y construye relaciones verdaderas en un grupo pequeño.", "Grow in faith and build real friendships in a small group."), action: tx("Buscar grupos", "Find groups"), to: "/casas-de-vida" },
    { icon: Star, title: tx("Descubre tu llamado", "Discover your calling"), desc: tx("Identifica tus dones y sirve donde el Padre te preparó.", "Find your gifts and serve where the Father prepared you."), action: tx("Áreas de servicio", "Serving areas"), to: "/voluntarios" },
  ];
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pt-6 lg:px-10">
      <div className="flex flex-col gap-3 sm:flex-row">
        <a href={MAPS} target="_blank" rel="noopener noreferrer" className={`${CTA} btn-primary`}><Navigation size={17} />{tx("Cómo llegar", "Get directions")}</a>
        <Link to="/virtual-tour" className={`${CTA} border border-[#D9B972]/60 text-[#D9B972]`}><Compass size={17} />{tx("Tour virtual", "Virtual tour")}</Link>
      </div>

      <section>
        <h2 className={H2}>{tx("Nuestros servicios", "Our services")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SERVICES.map(({ icon: Icon, es, en, whenEs, whenEn }) => (
            <Link key={es} to="/calendario" className="calm-tile-pulse gold-glow group relative flex items-center gap-4 rounded-2xl border bg-calm-paper p-4 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none" style={GOLD_BORDER}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D9B972]/50"><Icon size={20} strokeWidth={1.4} className="text-[#D9B972]" /></span>
              <div className="min-w-0">
                <h3 className="font-display text-xl leading-tight text-calm-ink">{tx(es, en)}</h3>
                <p className="mt-0.5 flex items-center gap-1.5 font-body text-xs text-calm-muted"><Clock size={13} className="text-[#D9B972]" />{tx(whenEs, whenEn)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className={H2}>{tx("Ubicación", "Location")}</h2>
        <div className="overflow-hidden rounded-2xl border" style={GOLD_BORDER}>
          <iframe title="Nación de Fe Michigan" loading="lazy" className="h-64 w-full border-0 [filter:grayscale(1)_contrast(1.05)]" src={`https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`} allowFullScreen />
        </div>
        <p className="mt-3 flex items-start gap-2 font-body text-sm text-calm-ink"><MapPin size={16} className="mt-0.5 shrink-0 text-[#D9B972]" />{ADDRESS}</p>
      </section>

      <section>
        <h2 className={H2}>{tx("Tu camino con nosotros", "Your path with us")}</h2>
        <div className="space-y-3">{steps.map((s, i) => <StepCard key={s.to} num={`0${i + 1}`} {...s} />)}</div>
      </section>

      <section className="pb-6">
        <h2 className={H2}>{tx("Conéctate hoy", "Connect today")}</h2>
        <ContactForm />
      </section>
    </div>
  );
}