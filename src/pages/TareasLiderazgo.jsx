import { useState, useEffect } from "react";
import Footer from "../components/Footer";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import StatsRow from "../components/shared/StatsRow";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Plus, CheckCircle2, Clock, AlertTriangle, Filter, Search, LayoutGrid, List } from "lucide-react";
import TaskCreateModal from "../components/tasks/TaskCreateModal";
import TaskCard from "../components/tasks/TaskCard";
import TaskKanbanBoard from "../components/tasks/TaskKanbanBoard";
import TaskSubmitModal from "../components/tasks/TaskSubmitModal";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { toast } from "sonner";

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
    try {
      await base44.entities.EventoTarea.update(taskId, {
        status: newStatus,
        ...(newStatus === "completada" ? { completed_at: new Date().toISOString() } : {}),
      });
    } catch (e) {
      console.error(e);
      loadTasks(); // revert optimistic change from server truth
      toast.error("No se pudo actualizar la tarea. Intenta de nuevo.");
    }
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === "pendiente").length,
    completed: tasks.filter(t => t.status === "completada" || t.status === "revisada").length,
    overdue: tasks.filter(t => t.status === "pendiente" && t.due_date && t.due_date < new Date().toISOString().split("T")[0]).length,
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <PageHero
        pageId="tareas-liderazgo" icon={Filter} tag="GESTIÓN" title="Tareas & Asignaciones"
        subtitle="Organiza, asigna y da seguimiento a las tareas de tu equipo de liderazgo."
        image="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&q=80"
        mobileTitle="Tareas"
      >
        {isLeader && (
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <button onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[12px] px-6 py-3 rounded-full shadow-gold hover:shadow-gold-lg hover:scale-[1.03] active:scale-[0.97] transition-all">
              <Plus size={14} /> Nueva Tarea
            </button>
          </div>
        )}
      </PageHero>
      <div className="pb-32 px-4 lg:px-20 max-w-[1200px] mx-auto pt-8">

        <MinistryDailyQuest
          ministryId="tareas-liderazgo"
          questTitle="Avanza una Tarea"
          questDescription="Completa o actualiza el estado de una tarea asignada"
          xpReward={25}
        />

        {/* Stats */}
        <div className="mb-6">
          <StatsRow stats={[
            { icon: Filter, value: stats.total, label: "Total", color: "from-white/20 to-white/5" },
            { icon: Clock, value: stats.pending, label: "Pendientes", color: "from-yellow-500 to-amber-600" },
            { icon: CheckCircle2, value: stats.completed, label: "Completadas", color: "from-green-500 to-emerald-600" },
            { icon: AlertTriangle, value: stats.overdue, label: "Vencidas", color: "from-red-500 to-rose-600" },
          ]} />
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