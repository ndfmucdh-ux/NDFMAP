import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Heart, AlertTriangle, User, Calendar, TrendingDown, Loader2, Sparkles, Shield, ChevronDown } from "lucide-react";
import ReactMarkdown from "react-markdown";

const FLAG_LABELS = {
  sin_actividad_30d: { label: "Sin actividad 30 días", color: "text-amber-400 bg-amber-400/10" },
  sin_actividad_60d: { label: "Sin actividad 60+ días", color: "text-red-400 bg-red-400/10" },
  peticiones_urgentes_recurrentes: { label: "Peticiones urgentes recurrentes", color: "text-red-400 bg-red-400/10" },
  peticiones_frecuentes: { label: "3+ peticiones de oración", color: "text-purple-400 bg-purple-400/10" },
  declinando_asistencia: { label: "Declinando asistencia", color: "text-orange-400 bg-orange-400/10" },
};

export default function PastoralCareReport() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedAi, setExpandedAi] = useState(false);

  const generate = async () => {
    setLoading(true);
    const res = await base44.functions.invoke("pastoralCareReport", {});
    setReport(res.data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 size={32} className="text-ndfm-gold animate-spin mb-4" />
        <p className="font-sans text-[13px] text-white/50">Analizando actividad de miembros...</p>
        <p className="font-sans text-[10px] text-white/25 mt-1">Esto puede tomar unos segundos</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-16">
        <Shield size={48} className="text-ndfm-gold/30 mx-auto mb-4" />
        <h3 className="font-serif font-bold text-white text-[20px] mb-2">Reporte de Cuidado Pastoral</h3>
        <p className="font-sans text-[13px] text-white/40 mb-6 max-w-[400px] mx-auto">Analiza automáticamente la actividad de los miembros y descubre quién necesita seguimiento prioritario.</p>
        <button onClick={generate}
          className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
          <Sparkles size={16} /> Generar Reporte
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 text-center">
          <p className="font-sans text-[9px] text-white/30 uppercase tracking-wider">Total Miembros</p>
          <p className="font-serif font-black text-white text-[28px] leading-none mt-1">{report.totalMembers}</p>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-center">
          <p className="font-sans text-[9px] text-green-400/60 uppercase tracking-wider">Activos 30d</p>
          <p className="font-serif font-black text-green-400 text-[28px] leading-none mt-1">{report.activeMembers30d}</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-center">
          <p className="font-sans text-[9px] text-red-400/60 uppercase tracking-wider">Necesitan Seguimiento</p>
          <p className="font-serif font-black text-red-400 text-[28px] leading-none mt-1">{report.priorityMembers?.length || 0}</p>
        </div>
      </div>

      {/* AI Summary */}
      {report.aiSummary && (
        <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl overflow-hidden">
          <button onClick={() => setExpandedAi(!expandedAi)}
            className="w-full flex items-center justify-between p-5">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-ndfm-gold" />
              <h4 className="font-sans text-[12px] font-bold text-ndfm-gold uppercase tracking-wider">Análisis IA</h4>
            </div>
            <ChevronDown size={16} className={`text-white/30 transition-transform ${expandedAi ? "rotate-180" : ""}`} />
          </button>
          {expandedAi && (
            <div className="px-5 pb-5 border-t border-white/8 pt-4">
              <div className="prose prose-sm prose-invert max-w-none font-sans text-[13px] leading-relaxed text-white/70">
                <ReactMarkdown>{report.aiSummary}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Priority Members */}
      <div>
        <h4 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-3 flex items-center gap-2">
          <AlertTriangle size={14} /> Miembros que Necesitan Seguimiento
        </h4>
        <div className="space-y-2">
          {(report.priorityMembers || []).map((m, i) => (
            <div key={i} className={`bg-ndfm-surface border rounded-xl p-4 ${m.priority === "alta" ? "border-red-500/30" : "border-white/8"}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <User size={14} className="text-white/30" />
                  <span className="font-sans text-[13px] font-bold text-white">{m.name}</span>
                  <span className={`font-sans text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-full ${m.priority === "alta" ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"}`}>
                    {m.priority}
                  </span>
                </div>
                <span className="font-sans text-[10px] text-white/25">{m.email}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {m.flags.map(f => {
                  const info = FLAG_LABELS[f] || { label: f, color: "text-white/40 bg-white/5" };
                  return <span key={f} className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${info.color}`}>{info.label}</span>;
                })}
              </div>
              <div className="flex gap-4 font-sans text-[10px] text-white/30">
                <span><Calendar size={10} className="inline mr-1" />Última asist: {m.lastAttendance || "Nunca"}</span>
                <span><Heart size={10} className="inline mr-1" />Peticiones 30d: {m.prayerRequests30d}</span>
                <span><TrendingDown size={10} className="inline mr-1" />Actividad 30d: {m.totalActivity30d}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button onClick={generate} className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-white/40 font-sans text-[11px] font-bold hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all flex items-center justify-center gap-2">
        <Sparkles size={12} /> Regenerar Reporte
      </button>
    </div>
  );
}