import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, Users, Home, Heart, MessageSquare, Clock, CheckCircle2, XCircle, ChevronDown } from "lucide-react";

const ROLE_META = {
  admin: { label: "Administrador Completo", icon: Shield, color: "from-amber-500 to-orange-600" },
  group_leader: { label: "Líder de Grupo", icon: Users, color: "from-blue-500 to-indigo-600" },
  casa_vida_leader: { label: "Líder Casa de Vida", icon: Home, color: "from-emerald-500 to-teal-600" },
  mentor: { label: "Mentor", icon: Heart, color: "from-purple-500 to-violet-600" },
  pastoral_care: { label: "Cuidado Pastoral", icon: MessageSquare, color: "from-rose-500 to-pink-600" },
};

export default function RoleRequestsAdmin() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    base44.entities.RoleRequest.list("-created_date", 100).then(data => {
      setRequests(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleReview = async (reqId, status) => {
    setProcessing(reqId);
    const res = await base44.functions.invoke("notifyRoleRequest", {
      action: "review",
      requestId: reqId,
      requestData: { status }
    });
    if (res.data?.success) {
      setRequests(prev => prev.map(r => r.id === reqId ? res.data.roleRequest : r));
    }
    setProcessing(null);
  };

  const filtered = requests.filter(r => filter === "all" || r.status === filter);
  const pendingCount = requests.filter(r => r.status === "pending").length;

  if (loading) return (
    <div className="flex justify-center py-16">
      <div className="w-8 h-8 border-3 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Stats header */}
      <div className="flex flex-wrap gap-3 items-center">
        {["pending", "approved", "denied", "all"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`font-sans text-[12px] font-bold px-4 py-2 rounded-full border transition-all ${
              filter === f ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold" : "bg-white/[0.03] border-white/[0.06] text-white/50 hover:text-white/70"
            }`}>
            {f === "pending" ? `Pendientes (${pendingCount})` : f === "approved" ? "Aprobadas" : f === "denied" ? "Denegadas" : "Todas"}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white/[0.02] rounded-2xl border border-white/[0.05]">
          <Shield size={32} className="text-white/15 mx-auto mb-3" />
          <p className="font-sans text-[13px] text-white/30">No hay solicitudes {filter === "all" ? "" : "en este estado"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(req => {
            const meta = ROLE_META[req.requested_role] || ROLE_META.admin;
            const Icon = meta.icon;
            const isPending = req.status === "pending";
            const isProcessing = processing === req.id;
            return (
              <div key={req.id} className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${meta.color} flex items-center justify-center shrink-0 shadow-md`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-sans font-bold text-white text-[14px]">{req.user_name}</p>
                      <span className={`font-sans text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        req.status === "pending" ? "bg-amber-400/15 text-amber-400" : req.status === "approved" ? "bg-green-400/15 text-green-400" : "bg-red-400/15 text-red-400"
                      }`}>
                        {req.status === "pending" ? "Pendiente" : req.status === "approved" ? "Aprobada" : "Denegada"}
                      </span>
                    </div>
                    <p className="font-sans text-[12px] text-ndfm-gold/80 font-semibold mb-1">{meta.label}</p>
                    <p className="font-sans text-[12px] text-white/50">{req.user_email}</p>
                    <p className="font-sans text-[12px] text-white/40 mt-2 italic">"{req.reason}"</p>
                    {req.reviewed_by && (
                      <p className="font-sans text-[10px] text-white/25 mt-2">Revisado por: {req.reviewed_by}</p>
                    )}
                  </div>
                </div>
                {isPending && (
                  <div className="flex gap-3 mt-4 ml-15">
                    <button onClick={() => handleReview(req.id, "approved")} disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-500/15 border border-green-500/25 text-green-400 font-sans text-[12px] font-bold hover:bg-green-500/25 transition-colors disabled:opacity-40">
                      {isProcessing ? <div className="w-3 h-3 border-2 border-green-400 border-t-transparent rounded-full animate-spin" /> : <><CheckCircle2 size={14} /> Aprobar</>}
                    </button>
                    <button onClick={() => handleReview(req.id, "denied")} disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/15 border border-red-500/25 text-red-400 font-sans text-[12px] font-bold hover:bg-red-500/25 transition-colors disabled:opacity-40">
                      <XCircle size={14} /> Denegar
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}