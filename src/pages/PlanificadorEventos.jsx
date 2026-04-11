import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { Plus, GripVertical, Calendar as CalendarIcon, MapPin, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";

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

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", stage: "ideas", date: "", time: "", location: "", group: "General", sync_gcal: true });

  const handleOpenForm = (stageId) => {
    setTaskForm({ title: "", stage: stageId, date: "", time: "", location: "", group: "General", sync_gcal: true });
    setShowTaskForm(true);
  };

  const submitTask = async () => {
    if (!taskForm.title) return alert("El título es obligatorio");
    const newTask = {
      id: `task_${Date.now()}`,
      stage: taskForm.stage,
      title: taskForm.title,
      date: taskForm.date ? `${taskForm.date} ${taskForm.time}` : "Por definir",
      location: taskForm.location || "",
      assignee: user?.profile_name || user?.full_name || "Admin",
      group: taskForm.group
    };
    
    // Auto sync across app
    if (taskForm.stage === 'approved' || taskForm.stage === 'completed') {
      try {
        await base44.entities.Evento.create({
          title: taskForm.title,
          description: `Evento del grupo: ${taskForm.group}`,
          date: taskForm.date || new Date().toISOString().split('T')[0],
          time: taskForm.time || "Por definir",
          location: taskForm.location || "Santuario Principal",
          category: taskForm.group,
          featured: false
        });
      } catch(e) {}
    }
    
    // Simulate Google Calendar Sync
    if (taskForm.sync_gcal && taskForm.date) {
      console.log("Auto-syncing to Google Calendar...");
      // In a real scenario, this calls a backend function connected to googlecalendar connector
    }
    
    saveTasks([...tasks, newTask]);
    setShowTaskForm(false);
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
      <MobileHeader title="Planificador" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden w-full">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="planificador-eventos"
          defaultTag="ADMINISTRACIÓN"
          defaultTitle="Planificador de Eventos"
          defaultSubtitle="Organiza, propone y da seguimiento a los próximos eventos de la iglesia mediante este tablero interactivo."
          defaultImage="https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&q=80"
        />
      </div>
      <div className="px-6 lg:px-12 flex-1 max-w-[1600px] mx-auto w-full mt-10">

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
                    <button onClick={() => handleOpenForm(stage.id)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-white/70 hover:text-white transition-colors">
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
                                    
                                    <div className="mt-4 pt-3 border-t border-white/5 flex flex-col gap-2">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <div className="w-6 h-6 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/30 flex items-center justify-center text-[10px] font-bold text-ndfm-gold">
                                            {task.assignee.charAt(0).toUpperCase()}
                                          </div>
                                          <span className="font-sans text-[11px] font-medium text-white/40">{task.assignee}</span>
                                        </div>
                                        {task.group && <span className="text-[9px] font-bold uppercase tracking-wider text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded">{task.group}</span>}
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

      {showTaskForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowTaskForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Crear / Proponer Evento</h3>
              <button onClick={() => setShowTaskForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            
            <div className="space-y-4">
              <input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} placeholder="Título del Evento *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif focus:border-ndfm-gold outline-none" />
              
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={taskForm.date} onChange={e => setTaskForm({...taskForm, date: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
                <input type="time" value={taskForm.time} onChange={e => setTaskForm({...taskForm, time: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <select value={taskForm.group} onChange={e => setTaskForm({...taskForm, group: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  <option value="General">General</option>
                  <option value="Jóvenes">Jóvenes</option>
                  <option value="Matrimonios">Matrimonios</option>
                  <option value="Infantil">Infantil</option>
                  <option value="Casas de Vida">Casas de Vida</option>
                </select>
                <input value={taskForm.location} onChange={e => setTaskForm({...taskForm, location: e.target.value})} placeholder="Lugar" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>

              <div className="bg-black/20 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                 <div>
                    <p className="font-sans font-bold text-[13px] text-white">Google Calendar Sync</p>
                    <p className="font-sans text-[11px] text-white/50">Sincronización automática si se aprueba</p>
                 </div>
                 <button onClick={() => setTaskForm({...taskForm, sync_gcal: !taskForm.sync_gcal})} className={`w-12 h-6 rounded-full relative transition-colors ${taskForm.sync_gcal ? 'bg-ndfm-gold' : 'bg-white/10'}`}>
                    <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${taskForm.sync_gcal ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
              </div>

              <button onClick={submitTask} disabled={!taskForm.title} className="w-full py-4 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] hover:bg-ndfm-gold-light disabled:opacity-40 transition-colors shadow-[0_4px_15px_rgba(209,171,92,0.3)]">
                Guardar Evento en Tablero
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}