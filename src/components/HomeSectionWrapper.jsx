import { Edit2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const SECTION_LABELS = {
  quienes: "Quiénes Somos",
  bible: "Biblia Interactiva",
  devotional: "Devocional del Día",
  plans: "Planes de Lectura",
  navtiles: "Navegación Rápida",
  sermons: "Predicaciones",
  visit: "Planea tu Visita",
  events: "Próximos Eventos",
  steps: "Pasos de Fe",
  ministry: "Ministerios",
  livestream: "En Vivo",
  scripture: "Escritura",
  giving: "Donaciones",
  testimonials: "Testimonios",
  prayer: "Oración",
  slider: "Carrusel",
};

export default function HomeSectionWrapper({ id, children, onEditClick }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <div className="relative group/section">
      {isAdmin && onEditClick && (
        <button
          onClick={onEditClick}
          className="absolute top-2 right-3 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-white/50 hover:text-ndfm-gold hover:border-ndfm-gold/40 font-sans text-[10px] font-bold opacity-0 group-hover/section:opacity-100 transition-all duration-300"
        >
          <Edit2 size={11} /> {SECTION_LABELS[id] || "Editar"}
        </button>
      )}
      {children}
    </div>
  );
}