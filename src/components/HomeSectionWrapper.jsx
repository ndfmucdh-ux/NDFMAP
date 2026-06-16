import { useState, useRef, useEffect } from "react";
import { Settings, ExternalLink, EyeOff, ChevronUp, ChevronDown, LayoutGrid, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";

const SECTION_META = {
  slider:       { label: "Carrusel",           editHref: null },
  quienes:      { label: "Quiénes Somos",      editHref: null },
  bible:        { label: "Biblia Interactiva",  editHref: "/biblia" },
  devotional:   { label: "Devocional del Día",  editHref: "/devocionales" },
  plans:        { label: "Planes de Lectura",   editHref: "/planes-lectura" },
  navtiles:     { label: "Navegación Rápida",   editHref: null },
  sermons:      { label: "Predicaciones",       editHref: "/blog-predicaciones" },
  visit:        { label: "Planea tu Visita",    editHref: "/onboarding" },
  events:       { label: "Próximos Eventos",    editHref: "/calendario" },
  steps:        { label: "Pasos de Fe",         editHref: "/primeros-pasos-hub" },
  ministry:     { label: "Ministerios",         editHref: "/ministerios-hub" },
  livestream:   { label: "En Vivo",             editHref: "/transmision" },
  scripture:    { label: "Escritura",           editHref: null },
  giving:       { label: "Donaciones",          editHref: "/donaciones" },
  testimonials: { label: "Testimonios",         editHref: "/testimonios" },
  prayer:       { label: "Oración",             editHref: "/oracion" },
  canalOracion: { label: "Canal de Oración",    editHref: "/canal-oracion" },
  battlepass:   { label: "Battle Pass",          editHref: null },
  fusion_events:{ label: "Fusion Events",        editHref: null },
  bible_quiz:   { label: "Quiz Bíblico",         editHref: null },
  ai_insights:  { label: "Insights IA",          editHref: null },
  leader_dashboard: { label: "Dashboard Líder",  editHref: "/leaders-dashboard" },
};

export default function HomeSectionWrapper({ id, children, onEditClick, onHide, onMoveUp, onMoveDown, isFirst, isLast, index = 0 }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const [showMenu, setShowMenu] = useState(false);
  // Only the first content section renders immediately; the rest mount near viewport.
  const [visible, setVisible] = useState(isFirst);
  const ref = useRef(null);

  // Lazy-render: only mount children when section scrolls near viewport
  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { rootMargin: "300px" } // pre-load near viewport for seamless mobile scroll
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  const placeholder = !visible ? (
    <div ref={ref} className="min-h-[120px]" />
  ) : null;

  if (!isAdmin) return placeholder || <>{children}</>;

  const meta = SECTION_META[id] || { label: id, editHref: null };

  return (
    <div className="relative group">
      {/* Admin floating toolbar — always visible on desktop */}
      <div
        className="absolute top-2 right-3 z-20 flex items-center gap-1 opacity-70 hover:opacity-100 lg:opacity-50 lg:hover:opacity-100"
        style={{ transition: 'opacity 0.2s' }}
      >
        {/* Direct edit link */}
        {meta.editHref && (
          <button
            onClick={() => { navigate(meta.editHref); window.scrollTo({ top: 0 }); }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-ndfm-gold/80 text-ndfm-dark font-sans text-[9px] font-bold backdrop-blur-md shadow-lg hover:bg-ndfm-gold transition-colors"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <Pencil size={9} /> Editar
          </button>
        )}
        {/* Gear menu */}
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white/50 hover:text-ndfm-gold font-sans text-[9px] font-bold"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <Settings size={10} />
        </button>
      </div>

      {/* Context menu */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
          <div className="absolute top-10 right-3 z-40 bg-[rgba(30,28,25,0.97)] backdrop-blur-xl border border-ndfm-gold/30 rounded-2xl shadow-2xl p-1.5 min-w-[210px]">
            <p className="px-3 py-1.5 font-sans text-[9px] text-white/30 uppercase tracking-wider">{meta.label}</p>

            {meta.editHref && (
              <button
                onClick={() => { setShowMenu(false); navigate(meta.editHref); window.scrollTo({ top: 0 }); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors"
              >
                <ExternalLink size={14} /> Editar contenido
              </button>
            )}

            {!isFirst && (
              <button
                onClick={() => { setShowMenu(false); onMoveUp?.(); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors"
              >
                <ChevronUp size={14} /> Mover arriba
              </button>
            )}

            {!isLast && (
              <button
                onClick={() => { setShowMenu(false); onMoveDown?.(); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors"
              >
                <ChevronDown size={14} /> Mover abajo
              </button>
            )}

            <button
              onClick={() => { setShowMenu(false); onEditClick?.(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-white/70 hover:text-ndfm-gold hover:bg-white/5 font-sans text-[12px] transition-colors"
            >
              <LayoutGrid size={14} /> Reordenar todas
            </button>

            <div className="mx-3 my-1 h-px bg-white/8" />

            <button
              onClick={() => { setShowMenu(false); onHide?.(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 font-sans text-[12px] transition-colors"
            >
              <EyeOff size={14} /> Ocultar sección
            </button>
          </div>
        </>
      )}

      {!visible ? <div ref={ref} className="min-h-[120px]" /> : children}
    </div>
  );
}