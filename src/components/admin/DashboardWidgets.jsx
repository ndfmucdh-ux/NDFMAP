import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { Calendar, DollarSign, Clock, Users, Music, ChevronRight, TrendingUp, AlertCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

function UpcomingServicesWidget() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = format(new Date(), "yyyy-MM-dd");
    base44.entities.ServicioSemanal.list("-date", 200).then(all => {
      const upcoming = all.filter(s => s.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
      setServices(upcoming);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const STATUS_COLORS = { borrador: "bg-white/20", planificado: "bg-blue-500", confirmado: "bg-green-500", completado: "bg-white/30", cancelado: "bg-red-500" };

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] flex items-center gap-2">
          <Calendar size={14} /> Próximas Celebraciones
        </h3>
        <button onClick={() => navigate("/service-planner")} className="font-sans text-[10px] text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-0.5">
          Ver todos <ChevronRight size={12} />
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center py-6"><div className="w-5 h-5 border-2 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
      ) : services.length === 0 ? (
        <p className="text-white/30 font-sans text-[12px] text-center py-4">Sin servicios próximos</p>
      ) : (
        <div className="space-y-2">
          {services.map(s => (
            <button key={s.id} onClick={() => navigate("/service-planner")}
              className="w-full text-left bg-white/3 border border-white/6 rounded-xl p-3 hover:border-ndfm-gold/30 transition-all flex items-center gap-3">
              <div className="text-center min-w-[40px]">
                <p className="font-sans text-[16px] font-black text-white leading-none">{s.date ? format(parseISO(s.date), "d") : "?"}</p>
                <p className="font-sans text-[8px] font-bold text-ndfm-gold uppercase">{s.date ? format(parseISO(s.date), "MMM", { locale: es }) : ""}</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[12px] font-bold text-white truncate">{s.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[s.status] || "bg-white/20"}`} />
                  <span className="font-sans text-[10px] text-white/40">{s.time} · {s.preacher_name || "Sin predicador"}</span>
                </div>
              </div>
              {s.worship_songs?.length > 0 && (
                <span className="font-sans text-[9px] text-white/30 flex items-center gap-1"><Music size={10} />{s.worship_songs.length}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function GivingSummaryWidget() {
  const navigate = useNavigate();
  const [data, setData] = useState({ total: 0, thisMonth: 0, count: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Donacion.list("-created_date", 500).then(donations => {
      const now = new Date();
      const thisMonthStr = format(now, "yyyy-MM");
      let total = 0, thisMonth = 0;
      donations.forEach(d => {
        const amt = Number(d.amount) || 0;
        total += amt;
        if (d.created_date?.startsWith(thisMonthStr)) thisMonth += amt;
      });
      setData({ total, thisMonth, count: donations.length });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] flex items-center gap-2">
          <DollarSign size={14} /> Resumen de Ofrendas
        </h3>
        <button onClick={() => navigate("/donaciones")} className="font-sans text-[10px] text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-0.5">
          Ver detalles <ChevronRight size={12} />
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center py-6"><div className="w-5 h-5 border-2 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          <div className="bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-xl p-4 text-center">
            <p className="font-sans text-[10px] text-ndfm-gold/70 uppercase tracking-wider mb-1">Este Mes</p>
            <p className="font-serif font-black text-ndfm-gold text-[28px] leading-none">${data.thisMonth.toLocaleString()}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white/3 rounded-xl p-3 text-center">
              <p className="font-sans text-[9px] text-white/40 uppercase mb-0.5">Total Histórico</p>
              <p className="font-sans text-[16px] font-bold text-white">${data.total.toLocaleString()}</p>
            </div>
            <div className="bg-white/3 rounded-xl p-3 text-center">
              <p className="font-sans text-[9px] text-white/40 uppercase mb-0.5">Transacciones</p>
              <p className="font-sans text-[16px] font-bold text-white">{data.count}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function WorkflowCardsWidget() {
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      base44.entities.EventoTarea.filter({ status: "pendiente" }, "-created_date", 10),
      base44.entities.RoleRequest.list("-created_date", 10),
      base44.entities.ModerationQueue.list("-created_date", 10),
    ]).then(([tasks, roles, mods]) => {
      const items = [];
      const taskList = tasks.status === "fulfilled" ? tasks.value : [];
      const roleList = roles.status === "fulfilled" ? roles.value : [];
      const modList = mods.status === "fulfilled" ? mods.value : [];

      if (taskList.length > 0) items.push({ label: "Tareas Pendientes", count: taskList.length, icon: Clock, color: "text-amber-400", href: "/tareas" });
      if (roleList.length > 0) items.push({ label: "Solicitudes de Rol", count: roleList.length, icon: Users, color: "text-blue-400", href: "/admin/centro?tab=solicitudes_rol" });
      if (modList.length > 0) items.push({ label: "Moderación", count: modList.length, icon: AlertCircle, color: "text-red-400", href: "/admin/centro?tab=moderacion" });

      setWorkflows(items);
      setLoading(false);
    });
  }, []);

  if (loading) return null;
  if (workflows.length === 0) return null;

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
      <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] flex items-center gap-2 mb-4">
        <TrendingUp size={14} /> Flujos Pendientes
      </h3>
      <div className="space-y-2">
        {workflows.map(w => {
          const Icon = w.icon;
          return (
            <button key={w.label} onClick={() => navigate(w.href)}
              className="w-full flex items-center gap-3 bg-white/3 border border-white/6 rounded-xl p-3 hover:border-ndfm-gold/30 transition-all">
              <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
                <Icon size={16} className={w.color} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-sans text-[12px] font-bold text-white">{w.label}</p>
              </div>
              <span className="font-sans text-[14px] font-black text-ndfm-gold">{w.count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { UpcomingServicesWidget, GivingSummaryWidget, WorkflowCardsWidget };