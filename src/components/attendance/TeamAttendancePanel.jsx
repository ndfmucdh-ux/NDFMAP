import { useState } from "react";
import { Brain, Loader2, Users, AlertTriangle, CheckCircle, QrCode, ChevronDown, ChevronUp, RefreshCcw } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function TeamAttendancePanel() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const loadAnalysis = async () => {
    setLoading(true);
    const res = await base44.functions.invoke('aiTeamAttendanceManager', { action: 'team_overview' });
    setData(res.data);
    setLoading(false);
  };

  if (!data) {
    return (
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6 text-center">
        <Brain size={32} className="text-ndfm-gold mx-auto mb-3" />
        <h3 className="font-serif font-bold text-white text-[18px] mb-2">Asistente IA de Equipos</h3>
        <p className="font-sans text-[12px] text-white/40 mb-5 max-w-[400px] mx-auto">
          Analiza la asistencia de todos los equipos, detecta miembros sin QR y recibe recomendaciones inteligentes.
        </p>
        <button onClick={loadAnalysis} disabled={loading}
          className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light disabled:opacity-50 transition-all">
          {loading ? <Loader2 size={16} className="animate-spin mx-auto" /> : "Analizar Equipos"}
        </button>
      </div>
    );
  }

  const scoreColor = data.health_score >= 70 ? 'text-green-400' : data.health_score >= 40 ? 'text-yellow-400' : 'text-red-400';
  const scoreBg = data.health_score >= 70 ? 'bg-green-500/15' : data.health_score >= 40 ? 'bg-yellow-500/15' : 'bg-red-500/15';

  return (
    <div className="space-y-4">
      {/* Header + Score */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl ${scoreBg} flex items-center justify-center`}>
              <span className={`font-sans font-black text-[20px] ${scoreColor}`}>{data.health_score}</span>
            </div>
            <div>
              <h3 className="font-sans text-[13px] font-bold text-white">Salud de Equipos</h3>
              <p className="font-sans text-[10px] text-white/40">{data.raw?.total_members} miembros totales</p>
            </div>
          </div>
          <button onClick={loadAnalysis} disabled={loading} className="text-white/30 hover:text-ndfm-gold p-2">
            <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
        <p className="font-sans text-[12px] text-white/60 leading-relaxed">{data.summary}</p>
      </div>

      {/* Alerts */}
      {data.alerts?.length > 0 && (
        <div className="space-y-2">
          {data.alerts.map((a, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${
              a.severity === 'critical' ? 'bg-red-500/8 border-red-500/20' :
              a.severity === 'warning' ? 'bg-yellow-500/8 border-yellow-500/20' : 'bg-blue-500/8 border-blue-500/20'
            }`}>
              <AlertTriangle size={14} className={
                a.severity === 'critical' ? 'text-red-400' : a.severity === 'warning' ? 'text-yellow-400' : 'text-blue-400'
              } />
              <p className="font-sans text-[11px] text-white/70">{a.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Team Breakdown */}
      {data.team_breakdown?.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
          <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-wider mb-3">EQUIPOS</p>
          <div className="space-y-2">
            {data.team_breakdown.map((t, i) => (
              <div key={i} className="flex items-center justify-between bg-white/3 border border-white/5 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <Users size={14} className="text-white/30" />
                  <div>
                    <p className="font-sans text-[12px] font-bold text-white">{t.team}</p>
                    <p className="font-sans text-[10px] text-white/40">{t.active}/{t.total} activos</p>
                  </div>
                </div>
                <span className={`font-sans text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  t.health === 'Saludable' ? 'bg-green-500/15 text-green-400' :
                  t.health === 'Moderado' ? 'bg-yellow-500/15 text-yellow-400' : 'bg-red-500/15 text-red-400'
                }`}>{t.health}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Members without QR */}
      {data.raw?.members_without_qr?.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
          <button onClick={() => setExpanded(expanded === 'qr' ? null : 'qr')} className="w-full flex items-center justify-between">
            <p className="font-sans text-[9px] text-red-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <QrCode size={12} /> SIN CÓDIGO QR ({data.raw.members_without_qr.length})
            </p>
            {expanded === 'qr' ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
          </button>
          {expanded === 'qr' && (
            <div className="mt-3 space-y-1.5">
              {data.raw.members_without_qr.map((m, i) => (
                <div key={i} className="flex items-center justify-between bg-red-500/5 border border-red-500/10 rounded-lg px-3 py-2">
                  <span className="font-sans text-[11px] text-white/70">{m.name}</span>
                  <span className="font-sans text-[9px] text-white/30">{m.team}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Members needing attention */}
      {data.members_needing_attention?.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
          <button onClick={() => setExpanded(expanded === 'attention' ? null : 'attention')} className="w-full flex items-center justify-between">
            <p className="font-sans text-[9px] text-yellow-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle size={12} /> NECESITAN SEGUIMIENTO ({data.members_needing_attention.length})
            </p>
            {expanded === 'attention' ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
          </button>
          {expanded === 'attention' && (
            <div className="mt-3 space-y-1.5">
              {data.members_needing_attention.map((m, i) => (
                <div key={i} className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg px-3 py-2">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[11px] text-white/70 font-bold">{m.name}</span>
                    <span className="font-sans text-[9px] text-white/30">{m.team}</span>
                  </div>
                  <p className="font-sans text-[10px] text-white/40 mt-0.5">{m.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recommendations */}
      {data.recommendations?.length > 0 && (
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
          <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-wider mb-3">💡 RECOMENDACIONES IA</p>
          <div className="space-y-2">
            {data.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle size={12} className="text-ndfm-gold mt-0.5 shrink-0" />
                <p className="font-sans text-[11px] text-white/60 leading-relaxed">{r}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}