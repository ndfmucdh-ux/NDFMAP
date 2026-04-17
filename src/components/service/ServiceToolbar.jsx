import { useState } from "react";
import { FileDown, Brain, Mail, Loader2, CheckCircle, AlertTriangle, Info, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function ServiceToolbar({ service, teamView, accentColor = "blue" }) {
  const [exporting, setExporting] = useState(false);
  const [validating, setValidating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [validation, setValidation] = useState(null);
  const [approvalResult, setApprovalResult] = useState(null);

  const handleExportPDF = async () => {
    setExporting(true);
    const res = await base44.functions.invoke('exportServicePDF', { serviceId: service.id, teamView }, { responseType: 'blob' });
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `servicio_${service.date}_${teamView}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExporting(false);
  };

  const handleValidate = async () => {
    setValidating(true);
    setValidation(null);
    const res = await base44.functions.invoke('validateServicePlan', { serviceId: service.id });
    setValidation(res.data);
    setValidating(false);
  };

  const handleApprove = async () => {
    if (!confirm('¿Aprobar este plan y notificar a todos los equipos por email?')) return;
    setApproving(true);
    const res = await base44.functions.invoke('notifyServiceApproved', { serviceId: service.id });
    setApprovalResult(res.data);
    setApproving(false);
  };

  const severityIcon = (sev) => {
    if (sev === 'critical') return <AlertTriangle size={12} className="text-red-400" />;
    if (sev === 'warning') return <AlertTriangle size={12} className="text-yellow-400" />;
    return <Info size={12} className="text-blue-400" />;
  };

  const colors = {
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400' },
    orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/20', text: 'text-orange-400' },
    emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400' },
  }[accentColor] || { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400' };

  return (
    <div className="mt-4 space-y-3">
      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <button onClick={handleExportPDF} disabled={exporting}
          className={`flex items-center gap-1.5 ${colors.bg} border ${colors.border} ${colors.text} font-sans font-bold text-[10px] px-3 py-2 rounded-lg transition-all hover:opacity-80 disabled:opacity-40`}>
          {exporting ? <Loader2 size={12} className="animate-spin" /> : <FileDown size={12} />} Exportar PDF
        </button>
        <button onClick={handleValidate} disabled={validating}
          className="flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-400 font-sans font-bold text-[10px] px-3 py-2 rounded-lg transition-all hover:opacity-80 disabled:opacity-40">
          {validating ? <Loader2 size={12} className="animate-spin" /> : <Brain size={12} />} IA: Validar Plan
        </button>
        {service.status !== 'confirmado' && (
          <button onClick={handleApprove} disabled={approving}
            className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 text-green-400 font-sans font-bold text-[10px] px-3 py-2 rounded-lg transition-all hover:opacity-80 disabled:opacity-40">
            {approving ? <Loader2 size={12} className="animate-spin" /> : <Mail size={12} />} Aprobar y Notificar
          </button>
        )}
      </div>

      {/* Approval result */}
      {approvalResult && (
        <div className="bg-green-500/10 border border-green-500/25 rounded-xl p-3">
          <div className="flex items-center justify-between">
            <p className="font-sans text-[11px] text-green-400 font-bold flex items-center gap-1.5">
              <CheckCircle size={12} /> Plan aprobado — {approvalResult.emails_sent} emails enviados
            </p>
            <button onClick={() => setApprovalResult(null)}><X size={12} className="text-white/30" /></button>
          </div>
        </div>
      )}

      {/* Validation results */}
      {validation && (
        <div className="bg-ndfm-surface border border-white/10 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-sans font-black text-[12px] ${
                validation.overall_score >= 80 ? 'bg-green-500/20 text-green-400' :
                validation.overall_score >= 50 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'
              }`}>{validation.overall_score}</div>
              <div>
                <p className="font-sans text-[11px] font-bold text-white">{validation.status_label}</p>
                <p className="font-sans text-[9px] text-white/40">Análisis IA del plan</p>
              </div>
            </div>
            <button onClick={() => setValidation(null)}><X size={14} className="text-white/30 hover:text-white" /></button>
          </div>

          <p className="font-sans text-[11px] text-white/60 leading-relaxed">{validation.summary}</p>

          {validation.missing_fields?.length > 0 && (
            <div>
              <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-wider mb-1.5">Campos Faltantes</p>
              {validation.missing_fields.map((f, i) => (
                <div key={i} className="flex items-start gap-2 mb-1">
                  {severityIcon(f.severity)}
                  <p className="font-sans text-[10px] text-white/60"><span className="text-white/80 font-bold">{f.field}:</span> {f.message}</p>
                </div>
              ))}
            </div>
          )}

          {validation.inconsistencies?.length > 0 && (
            <div>
              <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-wider mb-1.5">Incongruencias</p>
              {validation.inconsistencies.map((c, i) => (
                <div key={i} className="flex items-start gap-2 mb-1">
                  {severityIcon(c.severity)}
                  <p className="font-sans text-[10px] text-white/60"><span className="text-white/80 font-bold">{c.area}:</span> {c.message}</p>
                </div>
              ))}
            </div>
          )}

          {validation.sync_issues?.length > 0 && (
            <div>
              <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-wider mb-1.5">Desincronizaciones</p>
              {validation.sync_issues.map((s, i) => (
                <div key={i} className="flex items-start gap-2 mb-1">
                  <AlertTriangle size={12} className="text-orange-400" />
                  <p className="font-sans text-[10px] text-white/60"><span className="text-white/80 font-bold">{s.teams}:</span> {s.message}</p>
                </div>
              ))}
            </div>
          )}

          {validation.suggestions?.length > 0 && (
            <div>
              <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-wider mb-1.5">Sugerencias</p>
              {validation.suggestions.map((s, i) => (
                <p key={i} className="font-sans text-[10px] text-white/50 flex items-start gap-1.5 mb-1">
                  <span className="text-ndfm-gold">💡</span> {s}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}