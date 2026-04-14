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

  if (!isAdmin) return <>{children}</>;

  return (
    <div className="relative">
      {/* Admin edit pill — always visible on mobile, hover on desktop */}
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="absolute top-2 right-3 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white/40 active:text-ndfm-gold font-sans text-[10px] font-bold transition-all lg:opacity-0 lg:hover:opacity-100 lg:group-hover:opacity-100"
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        <Settings size={11} />
      </button>

      {/* Dropdown menu */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
          <div className="absolute top-10 right-3 z-40 bg-[rgba(30,28,25,0.97)] backdrop-blur-xl border border-ndfm-gold/30 rounded-2xl shadow-2xl p-1.5 min-w-[190px]">
            <p className="px-3 py-1.5 font-sans text-[9px] text-white/30 uppercase tracking-wider">{SECTION_LABELS[id]}</p>
            {[
              { icon: GripVertical, label: "Reordenar secciones", action: () => onEditClick?.() },
              { icon: Edit2, label: "Editar contenido", action: () => {} },
              { icon: Image, label: "Cambiar imagen", action: () => {} },
              { icon: Wand2, label: "Generar con IA", action: () => {} },
            ].map(item => (
              <button key={item.label} onClick={() => { setShowMenu(false); item.action(); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 active:text-ndfm-gold active:bg-white/5 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors">
                <item.icon size={14} /> {item.label}
              </button>
            ))}
          </div>
        </>
      )}

      {children}
    </div>
  );
}