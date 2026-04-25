import { useNavigate } from "react-router-dom";
import { Users, UserPlus, ChevronRight, Activity, Heart } from "lucide-react";

export default function LuminaPeoplePreview({ alertCount, memberCount, recentAlerts }) {
  const navigate = useNavigate();

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between p-4 pb-3 border-b border-white/6">
        <div>
          <h3 className="font-serif font-bold text-white text-[16px]">Personas & Pastoral</h3>
          <p className="font-sans text-white/30 text-[10px]">CRM, alertas y seguimiento</p>
        </div>
        <button onClick={() => { navigate("/people-crm"); window.scrollTo(0, 0); }} className="font-sans text-[10px] text-ndfm-gold font-bold flex items-center gap-0.5">
          CRM Completo <ChevronRight size={12} />
        </button>
      </div>

      <div className="grid grid-cols-3 divide-x divide-white/5 border-b border-white/5">
        <button onClick={() => { navigate("/people-crm"); window.scrollTo(0, 0); }} className="p-3 text-center hover:bg-white/3 transition-colors">
          <Users size={16} className="text-emerald-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[18px] leading-none">{memberCount}</p>
          <p className="font-sans text-white/30 text-[9px]">Miembros</p>
        </button>
        <button onClick={() => { navigate("/admin/pastoral"); window.scrollTo(0, 0); }} className="p-3 text-center hover:bg-white/3 transition-colors">
          <Heart size={16} className="text-rose-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[18px] leading-none">{alertCount}</p>
          <p className="font-sans text-white/30 text-[9px]">Alertas</p>
        </button>
        <button onClick={() => { navigate("/nuevos-creyentes"); window.scrollTo(0, 0); }} className="p-3 text-center hover:bg-white/3 transition-colors">
          <UserPlus size={16} className="text-sky-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[18px] leading-none">—</p>
          <p className="font-sans text-white/30 text-[9px]">Nuevos</p>
        </button>
      </div>

      {recentAlerts.length > 0 && (
        <div className="p-3 space-y-2">
          <p className="font-sans text-[9px] text-white/25 uppercase tracking-wider font-bold">Alertas Recientes</p>
          {recentAlerts.slice(0, 3).map(a => (
            <button key={a.id} onClick={() => { navigate("/admin/pastoral"); window.scrollTo(0, 0); }}
              className="w-full flex items-center gap-3 bg-white/3 rounded-xl p-2.5 hover:bg-white/5 transition-colors text-left">
              <div className={`w-2 h-2 rounded-full shrink-0 ${a.severity === "urgent" ? "bg-red-500" : a.severity === "warning" ? "bg-amber-500" : "bg-emerald-500"}`} />
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[11px] text-white/70 font-bold truncate">{a.user_name || a.user_email}</p>
                <p className="font-sans text-[9px] text-white/35 truncate">{a.message}</p>
              </div>
              <span className={`shrink-0 font-sans text-[8px] font-bold px-2 py-0.5 rounded-full ${a.status === "pendiente" ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                {a.status}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}