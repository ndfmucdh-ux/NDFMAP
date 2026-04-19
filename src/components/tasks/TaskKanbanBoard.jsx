import { useState, useCallback, memo } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import TaskKanbanCard from "./TaskKanbanCard";
import { motion, AnimatePresence } from "framer-motion";

const COLUMNS = [
  { id: "pendiente", label: "Pendiente", color: "border-yellow-500/40", headerBg: "bg-yellow-500/10", dot: "bg-yellow-400", textColor: "text-yellow-400" },
  { id: "en_progreso", label: "En Progreso", color: "border-blue-500/40", headerBg: "bg-blue-500/10", dot: "bg-blue-400", textColor: "text-blue-400" },
  { id: "completada", label: "Completada", color: "border-green-500/40", headerBg: "bg-green-500/10", dot: "bg-green-400", textColor: "text-green-400" },
  { id: "revisada", label: "Revisada", color: "border-emerald-500/40", headerBg: "bg-emerald-500/10", dot: "bg-emerald-400", textColor: "text-emerald-400" },
  { id: "rechazada", label: "Rechazada", color: "border-red-500/40", headerBg: "bg-red-500/10", dot: "bg-red-400", textColor: "text-red-400" },
];

const Column = memo(function Column({ col, tasks, isLeader, onRefresh, onSubmit }) {
  return (
    <Droppable droppableId={col.id}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={`flex-1 min-w-[260px] max-w-[320px] rounded-2xl border transition-all duration-200 ${
            snapshot.isDraggingOver
              ? `${col.color} bg-white/[0.04] shadow-[0_0_20px_rgba(209,171,92,0.08)]`
              : "border-white/[0.06] bg-white/[0.015]"
          }`}
        >
          {/* Column Header */}
          <div className={`px-4 py-3 rounded-t-2xl ${col.headerBg} border-b border-white/[0.06]`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                <span className={`font-sans text-[12px] font-bold ${col.textColor}`}>{col.label}</span>
              </div>
              <span className="font-sans text-[10px] font-bold text-white/25 bg-white/5 px-2 py-0.5 rounded-full">{tasks.length}</span>
            </div>
          </div>

          {/* Cards */}
          <div className="p-2 space-y-2 min-h-[120px] max-h-[calc(100vh-320px)] overflow-y-auto custom-scrollbar">
            <AnimatePresence>
              {tasks.map((task, index) => (
                <Draggable key={task.id} draggableId={task.id} index={index}>
                  {(dragProvided, dragSnapshot) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      {...dragProvided.dragHandleProps}
                      style={{
                        ...dragProvided.draggableProps.style,
                        transition: dragSnapshot.isDragging
                          ? "none"
                          : dragProvided.draggableProps.style?.transition || "transform 0.18s cubic-bezier(0.2,0,0,1)",
                      }}
                    >
                      <TaskKanbanCard
                        task={task}
                        isDragging={dragSnapshot.isDragging}
                        isLeader={isLeader}
                        onRefresh={onRefresh}
                        onSubmit={onSubmit}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
            </AnimatePresence>
            {provided.placeholder}
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="text-center py-8 px-4">
                <p className="font-sans text-[11px] text-white/15">Arrastra tareas aquí</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Droppable>
  );
});

export default function TaskKanbanBoard({ tasks, isLeader, onStatusChange, onRefresh, onSubmit }) {
  const handleDragEnd = useCallback((result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId;
    onStatusChange(draggableId, newStatus);
  }, [onStatusChange]);

  const tasksByColumn = {};
  COLUMNS.forEach(c => { tasksByColumn[c.id] = []; });
  tasks.forEach(t => {
    const col = tasksByColumn[t.status] ? t.status : "pendiente";
    tasksByColumn[col].push(t);
  });

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory lg:snap-none">
        {COLUMNS.map(col => (
          <Column
            key={col.id}
            col={col}
            tasks={tasksByColumn[col.id]}
            isLeader={isLeader}
            onRefresh={onRefresh}
            onSubmit={onSubmit}
          />
        ))}
      </div>
    </DragDropContext>
  );
}