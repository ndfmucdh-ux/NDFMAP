import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";

const events = [
  {
    id: 1,
    title: "Noche de Adoración",
    category: "Adoración",
    day: "12",
    month: "ABR",
    time: "7:00 PM",
    location: "Santuario Principal",
    description: "Una noche especial de alabanza y adoración para toda la familia. Ven y experimenta la presencia del Padre.",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80",
  },
  {
    id: 2,
    title: "Retiro de Jóvenes NDFM",
    category: "Jóvenes",
    day: "19",
    month: "ABR",
    time: "Sábado todo el día",
    location: "Camp Lake Michigan",
    description: "Un retiro transformador para los jóvenes. Dos días llenos de fe, aventura y comunidad.",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  },
  {
    id: 3,
    title: "Conferencia de Familia",
    category: "Familia",
    day: "26",
    month: "ABR",
    time: "10:00 AM – 5:00 PM",
    location: "Salón Multiusos",
    description: "Un día dedicado a fortalecer el hogar con principios bíblicos y prácticos.",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80",
  },
  {
    id: 4,
    title: "Bautismos NDFM",
    category: "Celebración",
    day: "3",
    month: "MAY",
    time: "11:00 AM",
    location: "Santuario Principal",
    description: "Celebramos con quienes dan el paso de declarar públicamente su fe. ¡Una celebración de vida nueva!",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
  },
  {
    id: 5,
    title: "Estudio Bíblico Intensivo",
    category: "Discipulado",
    day: "10",
    month: "MAY",
    time: "9:00 AM – 1:00 PM",
    location: "Salón de Clases A",
    description: "Profundiza en la Palabra con nuestros líderes. Ideal para nuevos creyentes y creyentes maduros.",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80",
  },
  {
    id: 6,
    title: "Noche de Parejas",
    category: "Matrimonios",
    day: "17",
    month: "MAY",
    time: "7:00 PM",
    location: "Salón Principal",
    description: "Una velada especial para fortalecer tu matrimonio en la fe y el amor.",
    image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80",
  },
];

const categories = ["Todos", "Adoración", "Jóvenes", "Familia", "Celebración", "Discipulado", "Matrimonios"];

import { useState } from "react";

export default function CalendarioEventos() {
  const [activeCategory, setActiveCategory] = useState("Todos");

  const filtered = activeCategory === "Todos" ? events : events.filter(e => e.category === activeCategory);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <div className="relative pt-[72px]">
        <div className="relative bg-[#1C1916] py-20 px-6 lg:px-20 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10 max-w-[800px] mx-auto">
            <BackButton />
            <div className="text-center mt-8">
              <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">PRÓXIMOS EVENTOS</span>
              <h1 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(32px,5vw,56px)" }}>
                Calendario de Eventos
              </h1>
              <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
              <p className="font-serif text-white/65 text-[17px] leading-[1.85]">
                Únete a lo que el Padre está haciendo en nuestra comunidad. Hay un evento para cada etapa de tu fe.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-ndfm-dark py-8 px-6 lg:px-20 border-b border-white/5">
        <div className="max-w-[1200px] mx-auto flex gap-2 flex-wrap justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-sans text-[12px] font-semibold px-5 py-2.5 rounded-full border transition-all duration-200 ${
                cat === activeCategory
                  ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                  : "bg-transparent text-white/55 border-white/20 hover:border-white/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ev) => (
            <div
              key={ev.id}
              className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300"
            >
              <div className="relative h-[200px] overflow-hidden">
                <img src={ev.image} alt={ev.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.6)] to-transparent" />
                <span className="absolute top-4 left-4 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full">
                  {ev.category}
                </span>
              </div>
              <div className="p-5 flex gap-4 items-start">
                <div className="flex-shrink-0 text-center w-12">
                  <span className="block font-sans font-black text-ndfm-gold text-[28px] leading-none">{ev.day}</span>
                  <span className="font-sans text-[10px] font-bold tracking-wider text-white/40 uppercase">{ev.month}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-serif font-bold text-white text-[17px] mb-1">{ev.title}</h4>
                  <p className="font-sans text-[12px] text-white/50 mb-2">{ev.time} · {ev.location}</p>
                  <p className="font-serif text-white/55 text-[13px] leading-relaxed mb-3">{ev.description}</p>
                  <button className="font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                    Registrarme →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Calendar — Breeze */}
      <div className="py-16 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-10">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">CALENDARIO COMPLETO</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(24px,4vw,38px)" }}>Todos los Eventos</h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mt-4" />
          </div>
          <div className="relative rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.25)] shadow-[0_0_60px_rgba(0,0,0,0.5)]">
            <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />
            <div className="bg-[#1C1916] px-6 py-3 flex items-center gap-3 border-b border-[rgba(209,171,92,0.1)]">
              <img
                src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                alt="NDFM"
                className="h-7 w-7 rounded-full object-cover"
              />
              <span className="font-sans text-[11px] font-bold text-white/70 tracking-wider uppercase">Nación de Fe Michigan — Agenda Oficial</span>
            </div>
            <div className="bg-ndfm-surface">
              <iframe
                src="https://ndfmucdh.breezechms.com/embed/calendar/grid?size=medium&color=%23D1AB5C&calendars=eyJpdiI6InBBa0NtWW1tMU42VUNCNElPQkVadXc9PSIsInZhbHVlIjoiaHUrVU9BZVpOcmd1bTRjL1Y1dGtoOFg1NjVhd1ZQMmM4bE9PZFpLd0hMVHR2cU1yY0pGRzloaTlYS2k0eU1uTUFVa1pzblZ2TzlQWTRhY0k0M3B3MGc9PSIsIm1hYyI6IjhmODIzNDZhYTY4MzgxYWI1ZDI5YWFhZjM5ODkzNWQ3NzE5Y2U2NDRiMzNiNzRlNTVjODY3OTc3N2M3MTlhZGMiLCJ0YWciOiIifQ%3D%3D"
                seamless="seamless"
                width="100%"
                height="800"
                scrolling="auto"
                frameBorder="0"
                style={{ border: "none", display: "block" }}
                title="Calendario NDFM"
              />
            </div>
            <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-ndfm-gold to-transparent" />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}