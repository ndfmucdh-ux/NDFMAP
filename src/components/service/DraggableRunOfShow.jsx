import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { GripVertical, Trash2, Plus, Clock, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const inputClass = "w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-[12px] text-white font-sans focus:border-ndfm-gold outline-none";

export default function DraggableRunOfShow({ items, onChange }) {
  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const reordered = Array.from(items);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    onChange(reordered);
  };

  const update = (idx, field, val) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: val };
    onChange(updated);
  };

  const remove = (idx) => onChange(items.filter((_, i) => i !== idx));
  const add = () => onChange([...items, { time: "", item: "", responsible: "", notes: "", duration_min: 0 }]);

  return (
    <div>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="runOfShow">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
              <AnimatePresence>
              {items.map((item, i) => (
                <Draggable key={`run-${i}`} draggableId={`run-${i}`} index={i}>
                  {(prov, snap) => (
                    <div ref={prov.innerRef} {...prov.draggableProps}
                      style={{
                        ...prov.draggableProps.style,
                        transition: snap.isDragging ? "none" : prov.draggableProps.style?.transition || "transform 0.18s cubic-bezier(0.2,0,0,1)",
                      }}
                      className={`bg-white/3 border rounded-xl p-3 ${snap.isDragging ? "border-ndfm-gold/40 shadow-[0_12px_40px_rgba(209,171,92,0.2)] bg-ndfm-gold/5 scale-[1.02] rotate-[0.5deg]" : "border-white/8"}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <div {...prov.dragHandleProps} className="text-white/20 hover:text-white/50 cursor-grab active:cursor-grabbing active:text-ndfm-gold transition-colors"><GripVertical size={16} /></div>
                        <span className="font-sans text-[10px] text-white/30 font-bold">#{i + 1}</span>
                        <div className="flex-1" />
                        <button onClick={() => remove(i)} className="text-red-400/40 hover:text-red-400"><Trash2 size={13} /></button>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        <div>
                          <label className="font-sans text-[8px] text-white/30 uppercase mb-0.5 block"><Clock size={8} className="inline mr-0.5" />Hora</label>
                          <input value={item.time} onChange={e => update(i, "time", e.target.value)} className={inputClass} placeholder="9:00" />
                        </div>
                        <div className="col-span-2">
                          <label className="font-sans text-[8px] text-white/30 uppercase mb-0.5 block">Elemento</label>
                          <input value={item.item} onChange={e => update(i, "item", e.target.value)} className={inputClass} placeholder="Adoración, Mensaje..." />
                        </div>
                        <div>
                          <label className="font-sans text-[8px] text-white/30 uppercase mb-0.5 block">Min</label>
                          <input type="number" value={item.duration_min || ""} onChange={e => update(i, "duration_min", Number(e.target.value))} className={inputClass} placeholder="5" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <label className="font-sans text-[8px] text-white/30 uppercase mb-0.5 block"><User size={8} className="inline mr-0.5" />Responsable</label>
                          <input value={item.responsible} onChange={e => update(i, "responsible", e.target.value)} className={inputClass} />
                        </div>
                        <div>
                          <label className="font-sans text-[8px] text-white/30 uppercase mb-0.5 block">Notas</label>
                          <input value={item.notes} onChange={e => update(i, "notes", e.target.value)} className={inputClass} />
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              </AnimatePresence>
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
      <button onClick={add}
        className="w-full mt-3 py-2.5 border border-dashed border-white/15 rounded-xl text-ndfm-gold font-sans text-[11px] font-bold flex items-center justify-center gap-1 hover:border-ndfm-gold/30 transition-all">
        <Plus size={12} /> Agregar Elemento
      </button>
    </div>
  );
}