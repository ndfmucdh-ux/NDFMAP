import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Plus, CheckCircle2, Clock, AlertTriangle, Filter, Search, LayoutGrid, List } from "lucide-react";
import TaskCreateModal from "../components/tasks/TaskCreateModal";
import TaskCard from "../components/tasks/TaskCard";
import TaskKanbanBoard from "../components/tasks/TaskKanbanBoard";
import TaskSubmitModal from "../components/tasks/TaskSubmitModal";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const LEADER_ROLES = ["admin", "pastor", "lider", "worship_leader"];
const PRIORITY_ORDER = { urgente: 0, alta: 1, media: 2, baja: 3 };

export default function TareasLiderazgo() {
  const { user } = useAuth();
  const isLeader = LEADER_ROLES.includes(user?.role);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [submitTask, setSubmitTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("board");

  useEffect(() => { loadTasks(); }, [user]);

  const loadTasks = async () => {
    setLoading(true);
    const all = await base44.entities.EventoTarea.list("-created_date", 200);
    // Leaders see all, volunteers see only theirs
    const visible = isLeader ? all : all.filter(t => t.assigned_to === user?.email);
    setTasks(visible);
    setLoading(false);
  };

  const filtered = tasks
    .filter(t => filterStatus === "all" || t.status === filterStatus)
    .filter(t => !search || t.title?.toLowerCase().includes(search.toLowerCase()) || t.assigned_name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9));

  const handleStatusChange = async (taskId, newStatus) => {
    // Optimistic update for ultra-fluid feel
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus, ...(newStatus === "completada" ? { completed_at: new Date().toISOString() } : {}) } : t));
    await base44.entities.EventoTarea.update(taskId, {
      status: newStatus,
      ...(newStatus === "completada" ? { completed_at: new Date().toISOString() } : {}),
    });
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === "pendiente").length,
    completed: tasks.filter(t => t.status === "completada" || t.status === "revisada").length,
    overdue: tasks.filter(t => t.status === "pendiente" && t.due_date && t.due_date < new Date().toISOString().split("T")[0]).length,
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-20 lg:pt-28 pb-32 px-4 lg:px-20 max-w-[1200px] mx-auto">
        <div className="hidden lg:block mb-4"><BackButton /></div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px]">GESTIÓN</span>
            <h1 className="font-serif font-black text-white text-[24px] lg:text-[36px]">Tareas & Asignaciones</h1>
          </div>
          {isLeader && (
            <button onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={14} /> Nueva Tarea
            </button>
          )}
        </div>

        <MinistryDailyQuest
          ministryId="tareas-liderazgo"
          questTitle="Avanza una Tarea"
          questDescription="Completa o actualiza el estado de una tarea asignada"
          xpReward={25}
        />

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total", value: stats.total, icon: Filter, color: "text-white/60" },
            { label: "Pendientes", value: stats.pending, icon: Clock, color: "text-yellow-400" },
            { label: "Completadas", value: stats.completed, icon: CheckCircle2, color: "text-green-400" },
            { label: "Vencidas", value: stats.overdue, icon: AlertTriangle, color: "text-red-400" },
          ].map(s => (
            <div key={s.label} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
              <s.icon size={16} className={s.color} />
              <p className="font-sans font-black text-white text-[22px] mt-1">{s.value}</p>
              <p className="font-sans text-[10px] text-white/40">{s.label}</p>
            </div>
          ))}
        </div>

        {/* View Toggle + Search */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <div className="flex bg-white/[0.03] rounded-xl p-1 border border-white/[0.06]">
            <button onClick={() => setViewMode("board")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold transition-all ${viewMode === "board" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/40 hover:text-white/60"}`}>
              <LayoutGrid size={13} /> Tablero
            </button>
            <button onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold transition-all ${viewMode === "list" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/40 hover:text-white/60"}`}>
              <List size={13} /> Lista
            </button>
          </div>
          {viewMode === "list" && ["all", "pendiente", "en_progreso", "completada", "revisada", "rechazada"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-full font-sans text-[11px] font-bold border transition-all ${filterStatus === s ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/50 border-white/10"}`}>
              {s === "all" ? "Todas" : s.replace("_", " ").replace(/^\w/, c => c.toUpperCase())}
            </button>
          ))}
          <div className="flex-1 min-w-[150px]">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar tarea..."
                className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-4 py-1.5 font-sans text-[12px] text-white placeholder:text-white/30 focus:border-ndfm-gold/40 outline-none" />
            </div>
          </div>
        </div>

        {/* Task Views */}
        {loading ? (
          <div className="text-center py-16"><div className="w-8 h-8 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : viewMode === "board" ? (
          <TaskKanbanBoard
            tasks={filtered}
            isLeader={isLeader}
            onStatusChange={handleStatusChange}
            onRefresh={loadTasks}
            onSubmit={(task) => setSubmitTask(task)}
          />
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-ndfm-surface rounded-2xl border border-white/6">
            <p className="font-sans text-white/30 text-[13px]">No hay tareas disponibles</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(task => (
              <TaskCard key={task.id} task={task} isLeader={isLeader}
                onRefresh={loadTasks}
                onSubmit={() => setSubmitTask(task)} />
            ))}
          </div>
        )}
      </div>

      {showCreate && <TaskCreateModal onClose={() => setShowCreate(false)} onSaved={loadTasks} />}
      {submitTask && <TaskSubmitModal task={submitTask} onClose={() => setSubmitTask(null)} onSaved={loadTasks} />}
      <Footer />
    </div>
  );
}