import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Brain, AlertTriangle, Activity, Loader2, RefreshCw, Shield, Eye } from "lucide-react";
import { format } from "date-fns";

export default function NurseryAiSummary({ children, logs, user }) {
  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [childSummaries, setChildSummaries] = useState({});

  const today = format(new Date(), "yyyy-MM-dd");
  const checkedIn = children.filter(c => c.status === "checked_in" && c.checkin_date === today);
  const todayLogs = logs.filter(l => l.timestamp && l.timestamp.startsWith(today));

  const generateAlerts = () => {
    const newAlerts = [];
    checkedIn.forEach(child => {
      const childLogs = todayLogs.filter(l => l.child_id === child.id);
      const lastLog = childLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
      
      // Alert: no activity for 45+ min
      if (lastLog) {
        const mins = (Date.now() - new Date(lastLog.timestamp).getTime()) / 60000;
        if (mins > 45) {
          newAlerts.push({ type: "isolated", child: child.child_name, msg: `Sin actividad registrada por ${Math.round(mins)} min`, severity: "high" });
        }
      } else if (child.checkin_time) {
        const mins = (Date.now() - new Date(`${today}T${child.checkin_time}`).getTime()) / 60000;
        if (mins > 30) {
          newAlerts.push({ type: "no_activity", child: child.child_name, msg: "Sin ninguna actividad registrada desde check-in", severity: "medium" });
        }
      }

      // Alert: incident logged
      const incidents = childLogs.filter(l => l.action === "incident");
      if (incidents.length > 0) {
        newAlerts.push({ type: "incident", child: child.child_name, msg: `${incidents.length} incidente(s) reportado(s)`, severity: "high" });
      }
    });
    setAlerts(newAlerts);
  };

  const generateAiSummary = async () => {
    setLoading(true);
    const logSummary = todayLogs.map(l => `${l.child_name}: ${l.action} - ${l.notes || "sin notas"} (${l.timestamp ? format(new Date(l.timestamp), "HH:mm") : ""})`).join("\n");
    const childrenList = checkedIn.map(c => `${c.child_name} (${c.age_months || "?"} meses, alergias: ${c.allergies || "ninguna"})`).join(", ");

    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un asistente de guardería pastoral para la iglesia Nación de Fe Michigan (Awaken Apostolic Network). Genera un resumen diario profesional y cálido en español.

Niños registrados hoy: ${childrenList}
Actividades del día:
${logSummary || "Sin actividades registradas aún."}

Genera:
1. RESUMEN GENERAL del día (2-3 oraciones)
2. ESTADO por niño (una línea cada uno: nombre, actividades realizadas, estado general)  
3. ALERTAS (si hay niños sin actividad o con incidentes)
4. RECOMENDACIONES para los voluntarios

Formato en JSON:`,
      response_json_schema: {
        type: "object",
        properties: {
          resumen_general: { type: "string" },
          estados: { type: "array", items: { type: "object", properties: { nombre: { type: "string" }, estado: { type: "string" }, emoji: { type: "string" } } } },
          alertas: { type: "array", items: { type: "string" } },
          recomendaciones: { type: "array", items: { type: "string" } }
        }
      }
    });

    setSummary(res);
    setLoading(false);
  };

  useEffect(() => { generateAlerts(); }, [children, logs]);

  // Generate per-child summary
  const generateChildSummary = async (child) => {
    setChildSummaries(prev => ({ ...prev, [child.id]: { loading: true } }));
    const childLogs = todayLogs.filter(l => l.child_id === child.id);
    const logText = childLogs.map(l => `${l.action}: ${l.notes || ""} (${l.timestamp ? format(new Date(l.timestamp), "HH:mm") : ""})`).join(", ");

    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Genera un resumen breve y cálido (3-4 oraciones, en español) de las actividades del niño "${child.child_name}" (${child.age_months || "?"} meses) en la guardería hoy. Actividades: ${logText || "sin actividad registrada"}. Incluye estado emocional estimado y recomendación.`
    });
    setChildSummaries(prev => ({ ...prev, [child.id]: { loading: false, text: res } }));
  };

  return (
    <div className="space-y-6">
      {/* AI Alerts Banner */}
      {alerts.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
          <h3 className="font-sans text-[11px] font-bold text-red-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <AlertTriangle size={14} /> ALERTAS DE VIGILANCIA IA ({alerts.length})
          </h3>
          <div className="space-y-2">
            {alerts.map((a, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${a.severity === "high" ? "bg-red-500/10" : "bg-amber-500/10"}`}>
                <AlertTriangle size={14} className={a.severity === "high" ? "text-red-400" : "text-amber-400"} />
                <div>
                  <p className="font-sans text-[12px] text-white/80 font-bold">{a.child}</p>
                  <p className="font-sans text-[11px] text-white/50">{a.msg}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Generate AI Summary Button */}
      <button onClick={generateAiSummary} disabled={loading}
        className="w-full bg-gradient-to-r from-purple-500/15 to-violet-500/15 border border-purple-500/20 rounded-2xl p-4 flex items-center justify-center gap-2 font-sans font-bold text-[13px] text-purple-300 hover:from-purple-500/25 hover:to-violet-500/25 transition-all disabled:opacity-40">
        {loading ? <Loader2 size={18} className="animate-spin" /> : <Brain size={18} />}
        Generar Resumen Diario con IA
      </button>

      {/* AI Summary */}
      {summary && (
        <div className="bg-purple-500/5 border border-purple-500/15 rounded-2xl p-5 space-y-4">
          <div>
            <h4 className="font-sans text-[10px] font-bold text-purple-300 uppercase tracking-wider mb-2">RESUMEN GENERAL</h4>
            <p className="font-serif text-[14px] text-white/70 leading-relaxed">{summary.resumen_general}</p>
          </div>

          {summary.estados?.length > 0 && (
            <div>
              <h4 className="font-sans text-[10px] font-bold text-purple-300 uppercase tracking-wider mb-2">ESTADO POR NIÑO</h4>
              <div className="space-y-1">
                {summary.estados.map((e, i) => (
                  <div key={i} className="flex items-center gap-2 bg-white/[0.03] rounded-lg p-2">
                    <span className="text-lg">{e.emoji || "👶"}</span>
                    <span className="font-sans text-[12px] text-white/60"><span className="font-bold text-white/80">{e.nombre}:</span> {e.estado}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {summary.alertas?.length > 0 && (
            <div>
              <h4 className="font-sans text-[10px] font-bold text-red-300 uppercase tracking-wider mb-2">ALERTAS</h4>
              {summary.alertas.map((a, i) => <p key={i} className="font-sans text-[12px] text-red-300/70">⚠ {a}</p>)}
            </div>
          )}

          {summary.recomendaciones?.length > 0 && (
            <div>
              <h4 className="font-sans text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-2">RECOMENDACIONES</h4>
              {summary.recomendaciones.map((r, i) => <p key={i} className="font-sans text-[12px] text-emerald-300/70">✓ {r}</p>)}
            </div>
          )}
        </div>
      )}

      {/* Per-child live status */}
      <div>
        <h3 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-4 flex items-center gap-2">
          <Eye size={12} /> SEGUIMIENTO EN VIVO ({checkedIn.length} niños)
        </h3>
        {checkedIn.length === 0 ? (
          <p className="font-sans text-[12px] text-white/30 text-center py-8">No hay niños en check-in hoy</p>
        ) : (
          <div className="grid gap-3">
            {checkedIn.map(child => {
              const childLogs = todayLogs.filter(l => l.child_id === child.id);
              const lastLog = childLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
              const cs = childSummaries[child.id];
              return (
                <div key={child.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-[14px]">
                        {child.child_name?.[0] || "?"}
                      </div>
                      <div>
                        <p className="font-sans font-bold text-white text-[13px]">{child.child_name}</p>
                        <p className="font-sans text-[10px] text-white/30">{child.age_months} meses · {childLogs.length} actividades hoy</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${lastLog && (Date.now() - new Date(lastLog.timestamp).getTime()) < 30 * 60000 ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
                      <button onClick={() => generateChildSummary(child)} className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1 rounded-full font-sans text-[9px] font-bold hover:bg-purple-500/20 transition-all">
                        {cs?.loading ? "..." : "IA Resumen"}
                      </button>
                    </div>
                  </div>
                  {lastLog && (
                    <p className="font-sans text-[10px] text-white/30 mb-1">
                      Última actividad: {lastLog.action} — {lastLog.timestamp ? format(new Date(lastLog.timestamp), "HH:mm") : ""}
                    </p>
                  )}
                  {cs?.text && !cs?.loading && (
                    <div className="mt-2 bg-purple-500/5 border border-purple-500/10 rounded-xl p-3">
                      <p className="font-serif text-[12px] text-white/60 leading-relaxed">{cs.text}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}