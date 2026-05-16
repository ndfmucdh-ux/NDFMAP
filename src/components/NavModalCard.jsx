import { Users } from "lucide-react";

/*
 * NavModalCard — a single rich content card inside NavModal.
 * Full image hero, overlay title, subtitle, tag pill, and member count.
 * Staggered CSS entrance animation for silky 60fps.
 */

/* Fallback images by keyword */
function getFallbackImage(href) {
  if (!href) return "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60";
  if (href.includes("oracion") || href.includes("peticion") || href.includes("canal-oracion")) return "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60";
  if (href.includes("biblia") || href.includes("devocional") || href.includes("planes") || href.includes("ruta") || href.includes("reto") || href.includes("clase") || href.includes("biblioteca") || href.includes("notas") || href.includes("mis-descarga")) return "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60";
  if (href.includes("sermon") || href.includes("predicacion") || href.includes("audio") || href.includes("serie") || href.includes("predicador") || href.includes("transmision") || href.includes("lumina") || href.includes("service") || href.includes("av-team") || href.includes("production") || href.includes("floor")) return "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60";
  if (href.includes("evento") || href.includes("calendario") || href.includes("checkin") || href.includes("gather")) return "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=60";
  if (href.includes("donacion") || href.includes("sanctuary") || href.includes("tienda") || href.includes("envio")) return "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60";
  if (href.includes("chat") || href.includes("muro") || href.includes("testimonio") || href.includes("suscripcion")) return "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60";
  if (href.includes("comunidad") || href.includes("noticias") || href.includes("directorio") || href.includes("encuesta") || href.includes("formulario") || href.includes("pastoral") || href.includes("voluntar") || href.includes("ministerio") || href.includes("shared") || href.includes("tarea") || href.includes("people") || href.includes("leaders") || href.includes("campus") || href.includes("guarderia")) return "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60";
  if (href.includes("mentori") || href.includes("nuevos") || href.includes("visita") || href.includes("onboarding") || href.includes("primeros") || href.includes("hijas") || href.includes("hijos")) return "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60";
  return "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60";
}

export default function NavModalCard({ item, meta, isActive, index, visible, onNavigate }) {
  const heroImg = item.image || getFallbackImage(item.href);
  const sub = meta.sub || "";
  const tag = meta.tag || "";
  const members = meta.members || 0;

  /* Staggered entrance: 40ms per card, max 400ms total */
  const delay = Math.min(index * 40, 400);

  return (
    <button
      onClick={() => onNavigate(item.href)}
      className="w-full text-left rounded-2xl overflow-hidden active:scale-[0.98] cursor-pointer"
      style={{
        WebkitTapHighlightColor: "transparent",
        border: isActive ? "1.5px solid rgba(209,171,92,0.35)" : "1px solid rgba(255,255,255,0.06)",
        background: "#1A1815",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms, transform 0.4s cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms`,
      }}
    >
      {/* Hero image */}
      <div className="relative w-full" style={{ height: 140 }}>
        <img
          src={heroImg}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
          style={{ filter: "brightness(0.45) saturate(0.75)" }}
        />
        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, #1A1815 8%, rgba(26,24,21,0.5) 50%, rgba(26,24,21,0.1) 100%)" }}
        />

        {/* Tag pill top-right */}
        {tag && (
          <div className="absolute top-3 right-3">
            <span
              className="font-sans text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-lg"
              style={{
                background: "rgba(209,171,92,0.18)",
                color: "#D1AB5C",
                border: "0.5px solid rgba(209,171,92,0.25)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
            >
              {tag}
            </span>
          </div>
        )}
      </div>

      {/* Content area */}
      <div className="px-4 pt-1 pb-3.5">
        {/* Title */}
        <h3 className="font-serif font-black text-white text-[17px] leading-snug">
          {item.label}
        </h3>

        {/* Subtitle */}
        {sub && (
          <p className="font-sans text-[12.5px] text-white/40 mt-1 leading-relaxed line-clamp-2">
            {sub}
          </p>
        )}

        {/* Bottom row: leader + members */}
        {members > 0 && (
          <div className="flex items-center gap-3 mt-2.5 pt-2.5" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            <div className="flex items-center gap-1.5">
              <Users size={12} className="text-ndfm-gold/50" />
              <span className="font-sans text-[11px] text-ndfm-gold/60 font-semibold">{members}</span>
            </div>
          </div>
        )}
      </div>
    </button>
  );
}