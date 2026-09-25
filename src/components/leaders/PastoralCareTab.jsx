import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Heart, AlertTriangle, MessageCircle, Users, Sparkles, CheckCircle2, Clock, Shield, Plus, Edit2, User } from "lucide-react";
import { format } from "date-fns";
import PastoralAlertForm from "../pastoral/PastoralAlertForm";
import '@/components/pastoral/care-surfaces.css';

const STATUS_STYLES = {
  pendiente: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  en_proceso: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  resuelta: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  descartada: "bg-white/5 text-white/30 border-white/10",
};

const SEVERITY_STYLES = {
  info: "bg-blue-500/15 text-blue-400",
  warning: "bg-amber-500/15 text-amber-400",
  urgent: "bg-red-500/15 text-red-400",
};

export default function PastoralCareTab() {
  const { user } = useAuth();
  const [peticiones, setPeticiones] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [insights, setInsights] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);

  const loadData = async () => {
    const [pet, al] = await Promise.all([
      base44.entities.PeticionOracion.filter({ privacy: "lideres" }, "-created_date", 30).catch(() => []),
      base44.entities.PastoralAlert.list("-created_date", 50).catch(() => []),
    ]);
    setPeticiones(pet);
    setAlerts(al);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleAiInsights = async () => {
    setLoadingAi(true);
    const summary = peticiones.map(p => `${p.categoria}: ${p.texto?.substring(0, 80)}`).join("\n");
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un pastor asistente de IA para la iglesia Nación de Fe. Analiza las siguientes peticiones pastorales y genera: 1) Resumen de temas predominantes 2) Nivel de urgencia general 3) Recomendaciones pastorales 4) Personas que necesitan atención inmediata. Peticiones:\n${summary}\n\nResponde en español, formato conciso y pastoral.`
    });
    setInsights(typeof res === "string" ? res : "");
    setLoadingAi(false);
  };

  const handleStatusChange = async (alertId, newStatus) => {
    await base44.entities.PastoralAlert.update(alertId, {
      status: newStatus,
      ...(newStatus === "resuelta" ? { resolved_at: new Date().toISOString() } : {})
    });
    loadData();
  };

  const urgentAlerts = alerts.filter(a => a.severity === "urgent");

  return (
    <div className="care-surface space-y-6">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif font-bold text-white text-[20px]">Cuidado Pastoral</h2>
        <button onClick={() => { setEditingAlert(null); setShowAlertForm(true); }}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-calm-line bg-calm-paper px-5 py-2.5 font-body text-xs font-semibold text-calm-ink hover:bg-calm-sand transition-colors">
          <Plus size={14} /> Nueva Alerta
        </button>
      </div>

      {/* Urgent alerts banner */}
      {urgentAlerts.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
          <h4 className="font-sans text-[11px] font-bold text-red-400 uppercase tracking-wider mb-3 flex items-center gap-2"><AlertTriangle size={14} /> ALERTAS URGENTES</h4>
          {urgentAlerts.map(a => (
            <div key={a.id} className="flex items-start gap-3 mb-2 last:mb-0">
              <AlertTriangle size={14} className="text-red-400 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="font-sans text-[12px] text-white/80">{a.message}</p>
                <p className="font-sans text-[9px] text-white/30">{a.user_name || a.user_email} · {a.created_date ? format(new Date(a.created_date), "dd/MM HH:mm") : ""}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 text-center">
          <Heart size={18} className="text-rose-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[20px]">{peticiones.length}</p>
          <p className="font-sans text-[9px] text-white/40 uppercase">Peticiones Líderes</p>
        </div>
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 text-center">
          <AlertTriangle size={18} className="text-amber-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[20px]">{alerts.filter(a => a.status === "pendiente").length}</p>
          <p className="font-sans text-[9px] text-white/40 uppercase">Pendientes</p>
        </div>
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 text-center">
          <CheckCircle2 size={18} className="text-emerald-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[20px]">{alerts.filter(a => a.status === "resuelta").length}</p>
          <p className="font-sans text-[9px] text-white/40 uppercase">Resueltas</p>
        </div>
      </div>

      {/* AI Insights */}
      <button onClick={handleAiInsights} disabled={loadingAi || peticiones.length === 0}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-calm-line bg-calm-paper px-4 py-3 text-center font-body text-sm font-semibold text-calm-sage transition-colors hover:bg-calm-sand disabled:opacity-50 [&>svg]:shrink-0">
        {loadingAi ? <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" /> : <Sparkles size={18} />}
        IA: Análisis Pastoral Completo
      </button>
      {insights && (
        <div className="rounded-2xl border border-calm-line bg-calm-paper p-5">
          <pre className="font-sans text-[12px] text-white/65 whitespace-pre-wrap leading-relaxed">{insights}</pre>
        </div>
      )}

      {/* ═══ ALL ALERTS ═══ */}
      <div>
        <h3 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-4">ALERTAS PASTORALES</h3>
        {alerts.length === 0 ? (
          <div className="text-center py-10 bg-ndfm-surface border border-white/5 rounded-2xl">
            <Shield size={32} className="text-white/15 mx-auto mb-3" />
            <p className="font-sans text-[13px] text-white/30">No hay alertas pastorales</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map(a => (
              <div key={a.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 hover:border-ndfm-gold/20 transition-all">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${SEVERITY_STYLES[a.severity] || SEVERITY_STYLES.info}`}>{a.severity}</span>
                      <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded-full">{a.type}</span>
                      <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLES[a.status] || STATUS_STYLES.pendiente}`}>{a.status}</span>
                    </div>
                    <p className="font-sans text-[13px] text-white/80 leading-relaxed">{a.message}</p>
                    <p className="font-sans text-[10px] text-white/30 mt-1 flex items-center gap-1">
                      <User size={10} /> {a.user_name || a.user_email || "—"} · <Clock size={10} /> {a.created_date ? format(new Date(a.created_date), "dd/MM/yyyy") : ""}
                    </p>
                  </div>
                  <button onClick={() => { setEditingAlert(a); setShowAlertForm(true); }}
                    aria-label="Editar alerta" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-sage transition-colors">
                    <Edit2 size={14} />
                  </button>
                </div>

                {/* Assigned team */}
                {a.assigned_team?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-white/5">
                    <span className="font-sans text-[9px] text-white/25 mr-1 flex items-center gap-1"><Shield size={9} /> Equipo:</span>
                    {a.assigned_team.map(email => (
                      <span key={email} className="font-sans text-[10px] text-ndfm-gold bg-ndfm-gold/8 px-2 py-0.5 rounded-full">{email}</span>
                    ))}
                  </div>
                )}

                {/* Related users */}
                {a.related_users?.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/5">
                    <span className="font-sans text-[9px] text-white/25 flex items-center gap-1 mb-1.5"><Users size={9} /> Relacionados:</span>
                    <div className="space-y-1">
                      {a.related_users.map(ru => (
                        <div key={ru.email} className="flex flex-wrap items-center gap-x-2 gap-y-1 bg-calm-sand border border-calm-line rounded-lg px-2.5 py-2">
                          <p className="font-sans text-[11px] text-white/70 font-bold">{ru.name}</p>
                          <p className="font-sans text-[9px] text-white/35">{ru.email} · {ru.phone || "—"} · {ru.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {a.notes && (
                  <p className="font-sans text-[11px] text-white/40 italic mt-2 pt-2 border-t border-white/5">📝 {a.notes}</p>
                )}

                {/* Quick status actions */}
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-calm-line">
                  {["pendiente", "en_proceso", "resuelta"].map(s => (
                    <button key={s} onClick={() => handleStatusChange(a.id, s)}
                      aria-pressed={a.status === s}
                      className={`min-h-11 shrink-0 whitespace-nowrap font-body text-xs font-semibold px-3 py-2 rounded-full border transition-colors ${a.status === s ? 'border-calm-sage bg-calm-sand text-calm-sage' : 'border-calm-line bg-calm-paper text-calm-muted hover:text-calm-ink'}`}>
                      {s === "pendiente" ? "Pendiente" : s === "en_proceso" ? "En Proceso" : "Resuelta"}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Private prayer requests */}
      <div>
        <h3 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-4">PETICIONES DE LÍDERES (PRIVADAS)</h3>
        {loading ? (
          <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : peticiones.length === 0 ? (
          <div className="text-center py-10 bg-ndfm-surface border border-white/5 rounded-2xl">
            <Shield size={32} className="text-white/15 mx-auto mb-3" />
            <p className="font-sans text-[13px] text-white/30">No hay peticiones privadas de líderes</p>
          </div>
        ) : (
          <div className="space-y-3">
            {peticiones.map(p => (
              <div key={p.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 hover:border-ndfm-gold/20 transition-all">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded-full">{p.categoria}</span>
                      <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${p.status === "respondida" ? "text-emerald-400 bg-emerald-500/10" : "text-amber-400 bg-amber-500/10"}`}>
                        {p.status === "respondida" ? "Respondida" : "Activa"}
                      </span>
                    </div>
                    <p className="font-sans text-[13px] text-white/70 leading-relaxed">{p.texto}</p>
                    <p className="font-sans text-[10px] text-white/25 mt-2 flex items-center gap-1">
                      <Clock size={10} /> {p.created_date ? format(new Date(p.created_date), "dd/MM/yyyy") : ""}
                      {!p.anonimo && p.nombre && <> · {p.nombre}</>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle size={14} className="text-white/20" />
                    <span className="font-sans text-[10px] text-white/20">{p.praying_count || 0}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert Form Modal */}
      {showAlertForm && (
        <PastoralAlertForm
          alert={editingAlert}
          onClose={() => { setShowAlertForm(false); setEditingAlert(null); }}
          onSaved={() => { setShowAlertForm(false); setEditingAlert(null); loadData(); }}
        />
      )}
    </div>
  );
}