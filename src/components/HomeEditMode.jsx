import { useState, useEffect } from "react";
import { Edit3, Plus, X, Save, GripVertical, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const ALL_SECTIONS = [
  { id: "bible", label: "Biblia Interactiva", default: true },
  { id: "devotional", label: "Devocional del Día", default: true },
  { id: "plans", label: "Planes de Lectura", default: true },
  { id: "navtiles", label: "Navegación Rápida", default: true },
  { id: "quickaccess", label: "Accesos Rápidos", default: true },
  { id: "sermons", label: "Predicaciones Recientes", default: true },
  { id: "identity", label: "Quiénes Somos", default: true },
  { id: "leaderboard", label: "Ranking de Fe", default: true },
  { id: "visit", label: "Planear Visita", default: true },
  { id: "events", label: "Próximos Eventos", default: true },
  { id: "steps", label: "Pasos de Fe", default: true },
  { id: "ministry", label: "Ministerios", default: true },
  { id: "livestream", label: "En Vivo", default: true },
  { id: "scripture", label: "Escritura Diaria", default: true },
  { id: "giving", label: "Donaciones", default: true },
  { id: "testimonials", label: "Testimonios", default: true },
  { id: "prayer", label: "Conecta en Oración", default: true },
];

const DEFAULT_ORDER = ALL_SECTIONS.map(s => s.id);

export default function HomeEditMode({ sections, onSave, onClose }) {
  const [order, setOrder] = useState(sections || DEFAULT_ORDER);
  const [saving, setSaving] = useState(false);

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(order);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    setOrder(items);
  };

  const handleRemove = (id) => {
    setOrder(order.filter(s => s !== id));
  };

  const handleAdd = (id) => {
    if (!order.includes(id)) setOrder([...order, id]);
  };

  const handleSave = async () => {
    setSaving(true);
    await onSave(order);
    setSaving(false);
  };

  const removed = ALL_SECTIONS.filter(s => !order.includes(s.id));

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[500px] max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Edit3 size={18} className="text-ndfm-gold" />
            <h3 className="font-serif font-bold text-white text-[18px]">Personalizar Inicio</h3>
          </div>
          <button onClick={onClose} className="p-2 text-white/40 hover:text-white rounded-full hover:bg-white/10"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="font-sans text-[11px] text-white/40 mb-4">Arrastra para reordenar las secciones de tu pantalla de inicio.</p>
          
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="sections">
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
                  {order.map((id, index) => {
                    const section = ALL_SECTIONS.find(s => s.id === id);
                    if (!section) return null;
                    return (
                      <Draggable key={id} draggableId={id} index={index}>
                        {(prov, snap) => (
                          <div ref={prov.innerRef} {...prov.draggableProps}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${snap.isDragging ? 'bg-ndfm-gold/10 border-ndfm-gold/40 shadow-lg' : 'bg-white/5 border-white/8'}`}>
                            <div {...prov.dragHandleProps} className="text-white/30 hover:text-white/60 cursor-grab"><GripVertical size={16} /></div>
                            <span className="font-sans text-[13px] text-white flex-1">{section.label}</span>
                            <button onClick={() => handleRemove(id)} className="text-white/20 hover:text-red-400 p-1"><Trash2 size={14} /></button>
                          </div>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

          {/* Add tiles */}
          {removed.length > 0 && (
            <div className="mt-6">
              <p className="font-sans text-[11px] text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2"><Plus size={12} /> Agregar Sección</p>
              <div className="flex flex-wrap gap-2">
                {removed.map(s => (
                  <button key={s.id} onClick={() => handleAdd(s.id)}
                    className="px-3 py-2 rounded-xl bg-ndfm-gold/10 border border-ndfm-gold/20 text-ndfm-gold font-sans text-[11px] font-bold hover:bg-ndfm-gold/20 transition-colors">
                    + {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-5 border-t border-white/10 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 text-white/60 font-sans font-bold text-[13px] border border-white/10 hover:bg-white/10 transition-colors">Cancelar</button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}