import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Download, FileText, X, BarChart3, Eye } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

export default function AiReportGenerator() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [type, setType] = useState("global");
  const [scopeId, setScopeId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [reports, setReports] = useState([]);
  const [viewReport, setViewReport] = useState(null);
  const [downloading, setDownloading] = useState(null);
  const [casas, setCasas] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    base44.entities.ReporteGenerado.list("-created_date", 30).then(setReports).catch(() => {});
    base44.entities.CasaDeVida.list("-created_date", 100).then(setCasas).catch(() => {});
    base44.entities.User.list("-created_date", 500).then(setUsers).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    try {
      const res = await base44.functions.invoke("generateAiReport", { prompt, type, scopeId: scopeId || undefined });
      if (res.data?.report) setReports(prev => [res.data.report, ...prev]);
      setPrompt("");
      toast.success("Reporte generado.");
    } catch (error) {
      toast.error("No se pudo generar el reporte.");
    }
    setGenerating(false);
  };

  const handleDownloadPDF = async (reportId) => {
    setDownloading(reportId);
    try {
      const response = await base44.functions.invoke("generateReportPDF", { reportId });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `reporte_${reportId}.pdf`;
      document.body.appendChild(a); a.click(); window.URL.revokeObjectURL(url); document.body.removeChild(a);
    } catch (error) {
      toast.error("No se pudo descargar el PDF.");
    }
    setDownloading(null);
  };

  return (
    <div className="space-y-6">
      {/* Generator */}
      <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-purple-500/20 rounded-3xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-white text-[18px]">Generador de Reportes IA</h3>
            <p className="font-sans text-[11px] text-white/40">Describe el reporte y la IA lo genera con datos reales</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <NativeSelect value={type} onChange={e => { setType(e.target.value); setScopeId(""); }}
            className="px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-purple-500">
            <option value="global" className="bg-ndfm-dark">Global (toda la iglesia)</option>
            <option value="casa_vida" className="bg-ndfm-dark">Casa de Vida específica</option>
            <option value="usuario" className="bg-ndfm-dark">Usuario específico</option>
            <option value="ministerio" className="bg-ndfm-dark">Ministerio</option>
            <option value="personalizado" className="bg-ndfm-dark">Personalizado</option>
          </NativeSelect>
          {type === 'casa_vida' && (
            <NativeSelect value={scopeId} onChange={e => setScopeId(e.target.value)}
              className="px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-purple-500">
              <option value="">Seleccionar Casa...</option>
              {casas.map(c => <option key={c.id} value={c.id} className="bg-ndfm-dark">{c.name}</option>)}
            </NativeSelect>
          )}
          {type === 'usuario' && (
            <NativeSelect value={scopeId} onChange={e => setScopeId(e.target.value)}
              className="px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-purple-500">
              <option value="">Seleccionar Usuario...</option>
              {users.map(u => <option key={u.id} value={u.email} className="bg-ndfm-dark">{u.full_name || u.email}</option>)}
            </NativeSelect>
          )}
        </div>

        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3}
          placeholder="Ej: Reporte mensual de asistencia y crecimiento de todas las Casas de Vida con recomendaciones..."
          className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none resize-none focus:border-purple-500 placeholder:text-white/25 mb-3" />

        <button onClick={handleGenerate} disabled={generating || !prompt.trim()}
          className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-sans font-bold text-[13px] rounded-xl disabled:opacity-40 flex items-center justify-center gap-2">
          {generating ? <><Loader2 size={14} className="animate-spin" /> Generando reporte (usa IA avanzada)...</> : <><Sparkles size={14} /> Generar Reporte</>}
        </button>
      </div>

      {/* Reports List */}
      <div>
        <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-4">Reportes Generados ({reports.length})</h3>
        {reports.length === 0 ? (
          <div className="text-center py-12 bg-ndfm-surface rounded-2xl border border-white/5">
            <BarChart3 size={32} className="text-white/15 mx-auto mb-3" />
            <p className="font-sans text-[13px] text-white/30">Sin reportes generados aún</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map(r => (
              <div key={r.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 hover:border-ndfm-gold/20 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-bold text-white text-[15px] truncate">{r.title}</h4>
                    <p className="font-sans text-[11px] text-white/40 mt-1">{r.type} · {r.period || "—"} · por {r.generated_by_name}</p>
                    <p className="font-sans text-[12px] text-white/50 mt-2 line-clamp-2">{r.summary?.substring(0, 150)}...</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => setViewReport(r)} className="p-2 bg-white/5 rounded-lg text-white/40 hover:text-ndfm-gold border border-white/8" title="Ver">
                      <Eye size={14} />
                    </button>
                    <button onClick={() => handleDownloadPDF(r.id)} disabled={downloading === r.id}
                      className="p-2 bg-ndfm-gold/10 rounded-lg text-ndfm-gold border border-ndfm-gold/20 hover:bg-ndfm-gold hover:text-ndfm-dark transition-colors" title="PDF">
                      {downloading === r.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Report Modal */}
      {viewReport && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setViewReport(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            {viewReport.cover_image_url && (
              <div className="h-[150px] relative shrink-0">
                <img src={viewReport.cover_image_url} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
              </div>
            )}
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="font-sans text-[9px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full font-bold uppercase">{viewReport.type}</span>
                  <h2 className="font-serif font-bold text-white text-[22px] mt-2">{viewReport.title}</h2>
                  <p className="font-sans text-[11px] text-white/40 mt-1">{viewReport.period} · {viewReport.generated_by_name}</p>
                </div>
                <button onClick={() => setViewReport(null)} className="text-white/40 hover:text-white"><X size={18} /></button>
              </div>
              <div className="bg-ndfm-gold/5 border border-ndfm-gold/15 rounded-xl p-4 mb-4">
                <p className="font-sans text-[10px] text-ndfm-gold font-bold uppercase tracking-wider mb-2">Resumen Ejecutivo</p>
                <p className="font-sans text-[13px] text-white/70 leading-relaxed">{viewReport.summary}</p>
              </div>
              <div className="prose prose-sm prose-invert max-w-none font-sans text-[13px] text-white/70 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: viewReport.content_html }} />
            </div>
            <div className="p-4 border-t border-white/8 flex gap-3">
              <button onClick={() => handleDownloadPDF(viewReport.id)} disabled={downloading === viewReport.id}
                className="flex-1 py-2.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl flex items-center justify-center gap-2">
                {downloading === viewReport.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} Descargar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}