import { useState } from "react";
import { Edit2, Image, Wand2, GripVertical, Settings } from "lucide-react";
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
  const [showMenu, setShowMenu] = useState(false);

  if (!isAdmin) return <div>{children}</div>;

  return (
    <div className="relative group/section">
      {/* Admin floating toolbar */}
      <div className="absolute top-2 right-3 z-20 flex items-center gap-1 opacity-0 group-hover/section:opacity-100 transition-all duration-300">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white/50 hover:text-ndfm-gold hover:border-ndfm-gold/40 font-sans text-[10px] font-bold transition-all"
        >
          <Settings size={11} /> {SECTION_LABELS[id] || "Editar"}
        </button>
      </div>

      {/* Quick actions dropdown */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
          <div className="absolute top-10 right-3 z-40 bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl shadow-2xl p-2 min-w-[180px]">
            <p className="px-3 py-1.5 font-sans text-[9px] text-white/30 uppercase tracking-wider">{SECTION_LABELS[id]}</p>
            <button onClick={() => { setShowMenu(false); onEditClick?.(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors">
              <GripVertical size={14} /> Reordenar secciones
            </button>
            <button onClick={() => { setShowMenu(false); /* Navigate to the section's page for full edit */ }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors">
              <Edit2 size={14} /> Editar contenido
            </button>
            <button onClick={() => { setShowMenu(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors">
              <Image size={14} /> Cambiar imagen
            </button>
            <button onClick={() => { setShowMenu(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors">
              <Wand2 size={14} /> Generar con IA
            </button>
          </div>
        </>
      )}

      {children}
    </div>
  );
}