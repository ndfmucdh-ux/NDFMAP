import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Plus, GripVertical, Calendar as CalendarIcon, MapPin, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";

const STAGES = {
  ideas: { id: "ideas", title: "Ideas / Propuestas", color: "border-blue-500" },
  planning: { id: "planning", title: "En Planificación", color: "border-yellow-500" },
  approved: { id: "approved", title: "Aprobados / Confirmados", color: "border-green-500" },
  completed: { id: "completed", title: "Completados", color: "border-slate-500" }
};

const INITIAL_TASKS = [
  { id: "t1", stage: "ideas", title: "Noche de Alabanza Acústica", date: "Por definir", location: "Santuario", assignee: "Worship Team" },
  { id: "t2", stage: "planning", title: "Retiro de Hombres", date: "Agosto 2026", location: "Campamento Norte", assignee: "Pastor Juan" },
  { id: "t3", stage: "approved", title: "Cena de Matrimonios", date: "14 Feb 2026", location: "Salón Principal", assignee: "Equipo Matrimonios" }
];

export default function PlanificadorEventos() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!isAdmin && user) {
      navigate("/");
    }
    const saved = localStorage.getItem("ndfm_event_planner");
    if (saved) {
      setTasks(JSON.parse(saved));
    } else {
      setTasks(INITIAL_TASKS);
    }
  }, [isAdmin, user, navigate]);

  const saveTasks = (newTasks) => {
    setTasks(newTasks);
    localStorage.setItem("ndfm_event_planner", JSON.stringify(newTasks));
  };

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newTasks = Array.from(tasks);
    const draggedTaskIndex = newTasks.findIndex(t => t.id === draggableId);
    const draggedTask = newTasks[draggedTaskIndex];

    newTasks.splice(draggedTaskIndex, 1);
    draggedTask.stage = destination.droppableId;
    
    const stageTasks = newTasks.filter(t => t.stage === destination.droppableId);
    stageTasks.splice(destination.index, 0, draggedTask);
    
    const otherTasks = newTasks.filter(t => t.stage !== destination.droppableId);
    saveTasks([...otherTasks, ...stageTasks]);
  };

  const addTask = (stageId) => {
    const title = prompt("Título del evento o idea:");
    if (!title) return;
    const newTask = {
      id: `task_${Date.now()}`,
      stage: stageId,
      title,
      date: "Por definir",
      location: "",
      assignee: user?.profile_name || user?.full_name || "Admin"
    };
    saveTasks([...tasks, newTask]);
  };

  const deleteTask = (id) => {
    if (confirm("¿Eliminar esta idea/evento?")) {
      saveTasks(tasks.filter(t => t.id !== id));
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <div className="pt-32 px-6 lg:px-12 flex-1 max-w-[1600px] mx-auto w-full">
        <BackButton />
        <div className="mt-8 mb-10">
          <span className="inline-block bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/20 font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-1.5 rounded-full mb-4">ADMINISTRACIÓN</span>
          <h1 className="font-serif font-black text-white text-[32px] md:text-[44px] leading-tight mb-2">Planificador de Eventos</h1>
          <p className="font-sans text-white/50 text-[15px] max-w-[600px]">Organiza, propone y da seguimiento a los próximos eventos de la iglesia mediante este tablero interactivo.</p>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex flex-col lg:flex-row gap-6 pb-20 overflow-x-auto snap-x">
            {Object.values(STAGES).map(stage => {
              const stageTasks = tasks.filter(t => t.stage === stage.id);
              return (
                <div key={stage.id} className="flex-1 min-w-[320px] bg-ndfm-surface/50 border border-white/5 rounded-3xl p-5 flex flex-col snap-center">
                  <div className="flex items-center justify-between mb-4 px-2">
                    <h3 className="font-serif font-bold text-white text-[16px] flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full border-2 ${stage.color} bg-black/50`} />
                      {stage.title}
                      <span className="ml-2 font-sans text-[12px] bg-white/10 px-2 py-0.5 rounded-full text-white/60">{stageTasks.length}</span>
                    </h3>
                    <button onClick={() => addTask(stage.id)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-white/70 hover:text-white transition-colors">
                      <Plus size={16} />
                    </button>
                  </div>
                  
                  <Droppable droppableId={stage.id}>
                    {(provided, snapshot) => (
                      <div 
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 min-h-[150px] transition-colors rounded-2xl p-2 ${snapshot.isDraggingOver ? 'bg-white/5' : ''}`}
                      >
                        {stageTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={`bg-[#26241F] border border-[rgba(209,171,92,0.15)] rounded-2xl p-4 mb-3 group hover:border-[rgba(209,171,92,0.4)] transition-colors shadow-lg ${snapshot.isDragging ? 'shadow-[0_15px_40px_rgba(0,0,0,0.5)] border-[rgba(209,171,92,0.6)] rotate-2 z-50 relative' : ''}`}
                              >
                                <div className="flex items-start gap-3">
                                  <div {...provided.dragHandleProps} className="mt-1 text-white/20 hover:text-white/60 cursor-grab active:cursor-grabbing">
                                    <GripVertical size={16} />
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-serif font-bold text-white text-[15px] mb-2 pr-6 relative">
                                      {task.title}
                                      <button onClick={() => deleteTask(task.id)} className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-opacity">
                                        <X size={14} />
                                      </button>
                                    </h4>
                                    
                                    <div className="space-y-1.5 mt-3">
                                      <div className="flex items-center gap-2 font-sans text-[11px] text-white/50">
                                        <CalendarIcon size={12} className="text-ndfm-gold/70" /> {task.date}
                                      </div>
                                      {task.location && (
                                        <div className="flex items-center gap-2 font-sans text-[11px] text-white/50">
                                          <MapPin size={12} className="text-ndfm-gold/70" /> {task.location}
                                        </div>
                                      )}
                                    </div>
                                    
                                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/30 flex items-center justify-center text-[10px] font-bold text-ndfm-gold">
                                          {task.assignee.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-sans text-[11px] font-medium text-white/40">{task.assignee}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </div>
      <Footer />
    </div>
  );
}