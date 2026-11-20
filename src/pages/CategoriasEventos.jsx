import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useNavigate } from "react-router-dom";
import { Calendar, MapPin, Clock, Share2, Mail, Phone, ChevronRight, ExternalLink } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { parseISO, format, compareAsc } from "date-fns";
import { enUS, es } from "date-fns/locale";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { useLanguage } from '@/context/LanguageContext';

const CATEGORIES = [
  { id: "escuelas_ministerios", label: "Escuelas de Ministerios", labelEn: "Ministry Schools", image: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&q=80", color: "from-indigo-600 to-purple-700", desc: "Formación ministerial avanzada para líderes en desarrollo.", descEn: "Advanced ministry training for developing leaders." },
  { id: "eventos_especiales", label: "Eventos Especiales", labelEn: "Special Events", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80", color: "from-amber-500 to-orange-600", desc: "Conferencias, retiros y celebraciones especiales de la iglesia.", descEn: "Conferences, retreats, and special church celebrations." },
  { id: "escuela_matrimonios", label: "Escuela para Matrimonios", labelEn: "Marriage School", image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80", color: "from-rose-500 to-pink-600", desc: "Fortalecimiento y restauración del matrimonio bíblico.", descEn: "Strengthening and restoring biblical marriage." },
  { id: "escuela_dimensiones", label: "Escuela Dimensiones", labelEn: "Dimensions School", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=80", color: "from-emerald-500 to-teal-600", desc: "Profundiza en las dimensiones espirituales del Reino.", descEn: "Go deeper into the spiritual dimensions of the Kingdom." },
  { id: "fellowship", label: "Fellowship (Caballeros/Damas)", labelEn: "Fellowship (Men/Women)", image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80", color: "from-sky-500 to-blue-600", desc: "Confraternidad y crecimiento para hombres y mujeres de fe.", descEn: "Fellowship and growth for men and women of faith." },
  { id: "meet_ministries", label: "Meet The Ministries", labelEn: "Meet The Ministries", image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80", color: "from-violet-500 to-purple-600", desc: "Conoce y conéctate con cada ministerio de nuestra casa.", descEn: "Discover and connect with every ministry in our house." },
];

const CATEGORY_MAP = {
  escuelas_ministerios: ["Discipulado", "Escuela"],
  eventos_especiales: ["Celebración", "General", "Adoración"],
  escuela_matrimonios: ["Matrimonios"],
  escuela_dimensiones: ["Discipulado"],
  fellowship: ["Familia", "General"],
  meet_ministries: ["General"],
};

export default function CategoriasEventos() {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const en = lang === 'en';
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get("cat");
  const [selectedCat, setSelectedCat] = useState(catParam || null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Evento.list("-date", 500).then(data => {
      setEvents(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filteredEvents = selectedCat
    ? events.filter(e => {
        const mapped = CATEGORY_MAP[selectedCat] || [];
        return mapped.some(c => (e.category || "").toLowerCase().includes(c.toLowerCase()));
      }).sort((a, b) => (a.date || "").localeCompare(b.date || ""))
    : [];

  const googleCalUrl = (ev) => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title)}&details=${encodeURIComponent(ev.description || "")}&location=${encodeURIComponent(ev.location || "")}&dates=${(ev.date || "").replace(/-/g, "")}/${(ev.date || "").replace(/-/g, "")}`;
  const googleMapsUrl = (loc) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}`;
  const shareEvent = (ev) => {
    const text = `${ev.title}\n📅 ${ev.date} ${ev.time || ""}\n📍 ${ev.location || ""}\n${window.location.origin}/categorias-eventos?cat=${selectedCat}`;
    if (navigator.share) navigator.share({ title: ev.title, text });
    else { navigator.clipboard.writeText(text); alert(en ? "Link copied" : "Enlace copiado"); }
  };

  const catInfo = CATEGORIES.find(c => c.id === selectedCat);

  if (selectedCat && catInfo) {
    return (
      <div className="bg-calm-bg min-h-screen">
        <Nav />
        {/* Category Hero */}
        <div className="relative h-[280px] lg:h-[340px] overflow-hidden">
          <img src={catInfo.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-black/60 to-black/30" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 lg:p-16 max-w-[1200px] mx-auto">
            <button onClick={() => setSelectedCat(null)} className="font-sans text-[11px] text-on-image hover:text-calm-accent mb-3 flex items-center gap-1 self-start">← {en ? "All Categories" : "Todas las Categorías"}</button>
            <div className={`inline-flex self-start items-center bg-gradient-to-r ${catInfo.color} text-on-image font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2`}>
              {en ? catInfo.labelEn : catInfo.label}
            </div>
            <h1 className="font-serif font-black text-on-image text-[28px] lg:text-[40px] leading-tight">{en ? catInfo.labelEn : catInfo.label}</h1>
            <p className="font-sans text-[13px] text-on-image mt-2 max-w-[500px]">{en ? catInfo.descEn : catInfo.desc}</p>
          </div>
        </div>

        <div className="py-10 px-4 lg:px-20 max-w-[1200px] mx-auto pb-32">
          <p className="font-sans text-[11px] text-calm-ink/30 mb-6">{en ? `${filteredEvents.length} event${filteredEvents.length !== 1 ? "s" : ""} found` : `${filteredEvents.length} evento${filteredEvents.length !== 1 ? "s" : ""} encontrado${filteredEvents.length !== 1 ? "s" : ""}`}</p>

          {loading ? (
            <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-20 bg-calm-paper border border-calm-line rounded-3xl">
              <Calendar size={48} className="text-calm-ink/15 mx-auto mb-4" />
              <p className="font-serif text-calm-muted text-[16px]">{en ? "There are no events in this category yet." : "No hay eventos en esta categoría todavía."}</p>
              <button onClick={() => navigate("/calendario")} className="mt-4 font-sans text-[12px] text-calm-accent hover:underline">{en ? "See all events →" : "Ver todos los eventos →"}</button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEvents.map(ev => {
                let d; try { d = parseISO(ev.date); } catch { d = new Date(); }
                return (
                  <div key={ev.id} className="bg-calm-paper border border-calm-line rounded-2xl overflow-hidden hover:border-calm-accent/40 transition-all group">
                    <div className="flex flex-col lg:flex-row">
                      <div className="lg:w-[200px] h-[140px] lg:h-auto relative shrink-0">
                        <img src={ev.image_url || catInfo.image} alt="" className="w-full h-full object-cover" />
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-white/25 rounded-xl px-2 py-1 text-center min-w-[44px]">
                          <p className="font-sans text-[8px] font-bold text-on-image uppercase">{format(d, "MMM", { locale: en ? enUS : es })}</p>
                          <p className="font-serif font-black text-on-image text-[20px] leading-none">{format(d, "d")}</p>
                        </div>
                      </div>
                      <div className="flex-1 p-5">
                        <h3 className="font-serif font-bold text-calm-ink text-[18px] mb-2 group-hover:text-calm-accent transition-colors">{ev.title}</h3>
                        <div className="flex flex-wrap gap-3 mb-3">
                          {ev.time && <span className="flex items-center gap-1.5 font-sans text-[12px] text-calm-muted"><Clock size={13} className="text-calm-accent" />{ev.time}</span>}
                          {ev.location && (
                            <a href={googleMapsUrl(ev.location)} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 font-sans text-[12px] text-calm-muted hover:text-calm-accent transition-colors">
                              <MapPin size={13} className="text-calm-accent" />{ev.location} <ExternalLink size={10} />
                            </a>
                          )}
                        </div>
                        {ev.description && <p className="font-sans text-[13px] text-calm-muted line-clamp-2 mb-4">{ev.description}</p>}
                        <div className="flex flex-wrap gap-2">
                          <a href={googleCalUrl(ev)} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 bg-ndfm-gold/15 text-calm-accent border border-calm-accent/40 font-sans font-bold text-[10px] px-3 py-1.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                            <Calendar size={11} /> {en ? "Add to Calendar" : "Agregar al Calendario"}
                          </a>
                          <button onClick={() => shareEvent(ev)}
                            className="flex items-center gap-1 bg-calm-sand text-calm-muted border border-calm-line font-sans font-bold text-[10px] px-3 py-1.5 rounded-full hover:border-calm-accent/40 hover:text-calm-accent transition-all">
                            <Share2 size={11} /> {en ? "Share" : "Compartir"}
                          </button>
                          {ev.location && (
                            <a href={googleMapsUrl(ev.location)} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1 bg-calm-sand text-calm-muted border border-calm-line font-sans font-bold text-[10px] px-3 py-1.5 rounded-full hover:border-calm-accent/40 hover:text-calm-accent transition-all">
                              <MapPin size={11} /> {en ? "Map" : "Mapa"}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  // Category Grid
  return (
    <div className="bg-calm-bg min-h-screen">
      <Nav />
      {/* Hero */}
      <div className="relative h-[260px] lg:h-[320px] overflow-hidden">
        <img src="https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1400&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-black/60 to-black/30" />
        <div className="absolute inset-0 flex flex-col justify-end p-6 lg:p-16 max-w-[1200px] mx-auto">
          <div className="hidden lg:block mb-4"><BackButton /></div>
          <span className="font-sans text-[10px] font-bold text-calm-accent uppercase tracking-[3px]">{en ? "SCHEDULE" : "AGENDA"} {new Date().getFullYear()}</span>
          <h1 className="font-serif font-black text-on-image text-[28px] lg:text-[44px] leading-tight mt-1">{en ? "Upcoming Events" : "Próximos Eventos"}</h1>
          <p className="font-sans text-[13px] text-on-image mt-2">{en ? "Browse by category so you never miss a thing" : "Explora por categoría y no te pierdas nada"}</p>
        </div>
      </div>

      <div className="py-10 px-4 lg:px-20 max-w-[1200px] mx-auto pb-32">
        <div className="mb-8">
          <MinistryDailyQuest
            ministryId="categorias-eventos"
            questTitle="Explora un Evento"
            questTitleEn="Explore an Event"
            questDescription="Conoce las próximas actividades de la iglesia por categoría"
            questDescriptionEn="Discover upcoming church activities by category"
            xpReward={10}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map(cat => {
            const count = events.filter(e => (CATEGORY_MAP[cat.id] || []).some(c => (e.category || "").toLowerCase().includes(c.toLowerCase()))).length;
            return (
              <button key={cat.id} onClick={() => setSelectedCat(cat.id)}
                className="relative h-[200px] rounded-2xl overflow-hidden group text-left">
                <img src={cat.image} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                <div className="absolute inset-0 p-5 flex flex-col justify-end">
                  <div className={`inline-flex self-start bg-gradient-to-r ${cat.color} text-on-image font-sans text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2`}>
                    {count} {en ? `event${count !== 1 ? "s" : ""}` : `evento${count !== 1 ? "s" : ""}`}
                  </div>
                  <h3 className="font-serif font-bold text-on-image text-[18px] leading-tight group-hover:text-calm-accent transition-colors">{en ? cat.labelEn : cat.label}</h3>
                  <p className="font-sans text-[11px] text-on-image mt-1 line-clamp-2">{en ? cat.descEn : cat.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <Footer />
    </div>
  );
}