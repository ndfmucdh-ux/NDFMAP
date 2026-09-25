import { useNavigate } from "react-router-dom";
import { BarChart3, FileText, MessageSquare, Calendar, Users, Download, Shield, Zap, UserSearch, Mail, Building2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useState } from "react";
import AiEmailComposer from "../ai/AiEmailComposer";

export default function AdminQuickActions() {
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [showEmailComposer, setShowEmailComposer] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await base44.functions.invoke("exportAdminReport", {});
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reporte_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch(e) {
      alert("Error exportando reporte");
    }
    setExporting(false);
  };

  const actions = [
    { icon: UserSearch, label: "Personas CRM", desc: "Directorio y perfiles", onClick: () => navigate("/people-crm") },
    { icon: BarChart3, label: "Métricas Avanzadas", desc: "Análisis ministerial completo", onClick: () => navigate("/admin/centro?tab=analisis") },
    { icon: MessageSquare, label: "Pastoral", desc: "Seguimiento espiritual", onClick: () => navigate("/admin/centro?tab=pastoral") },
    { icon: Calendar, label: "Planificador", desc: "Gestión de eventos", onClick: () => navigate("/admin/centro?tab=planificador") },
    { icon: Download, label: "Exportar PDF", desc: exporting ? "Generando..." : "Reporte completo", onClick: handleExport },
    { icon: Mail, label: "Email IA", desc: "Hermana Elena", onClick: () => setShowEmailComposer(true) },
    { icon: Building2, label: "Campus", desc: "Multi-sitio", onClick: () => navigate("/campus") },
  ];

  return (
    <div>
      <h3 className="font-serif font-bold text-white text-[18px] mb-4">Acciones Rápidas</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {actions.map(a => {
          const Icon = a.icon;
          return (
            <button key={a.label} onClick={a.onClick} className="min-w-0 rounded-xl border border-calm-line bg-calm-paper p-4 text-left text-calm-ink hover:border-calm-sage hover:bg-calm-sand transition-colors group">
              <Icon size={20} className="text-ndfm-gold mb-2 group-hover:scale-110 transition-transform" />
              <p className="break-normal font-body text-xs font-semibold leading-snug text-calm-ink">{a.label}</p>
              <p className="mt-1 break-normal font-body text-xs leading-snug text-calm-muted">{a.desc}</p>
            </button>
          );
        })}
      </div>
      {showEmailComposer && <AiEmailComposer onClose={() => setShowEmailComposer(false)} />}
    </div>
  );
}