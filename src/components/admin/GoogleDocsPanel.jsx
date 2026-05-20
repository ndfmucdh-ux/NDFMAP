import { useState } from "react";
import { FileText, Sheet, Loader2, ExternalLink, Users, Heart, BarChart3 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function GoogleDocsPanel() {
  const [loading, setLoading] = useState(null);
  const [result, setResult] = useState(null);

  const actions = [
    {
      id: "volunteer_schedule",
      icon: Users,
      label: "Horarios de Voluntarios",
      description: "Genera un documento de Google Docs con los horarios de voluntarios de la semana actual.",
      fn: "organizeVolunteerSchedule",
      color: "from-blue-500 to-indigo-600",
    },
    {
      id: "prayer_requests",
      icon: Heart,
      label: "Peticiones de Oración",
      description: "Exporta todas las peticiones de oración activas a un Google Doc para revisión pastoral.",
      fn: "savePrayerRequestsToDoc",
      color: "from-rose-500 to-pink-600",
    },
    {
      id: "attendance_sheet",
      icon: BarChart3,
      label: "Reporte de Asistencia",
      description: "Genera un Google Sheet con las tendencias de asistencia del mes actual.",
      fn: "exportAttendanceToSheets",
      color: "from-emerald-500 to-teal-600",
    },
    {
      id: "sermon_notes",
      icon: FileText,
      label: "Notas de Sermón → Doc",
      description: "Exporta el resumen de un sermón a Google Docs para distribuir.",
      fn: null,
      color: "from-amber-500 to-orange-600",
      note: "Disponible desde cada sermón individual.",
    },
  ];

  const handleAction = async (action) => {
    if (!action.fn) return;
    setLoading(action.id);
    setResult(null);
    const payload = action.id === "volunteer_schedule" ? { weekStart: new Date().toISOString().split("T")[0] } : {};
    const res = await base44.functions.invoke(action.fn, payload);
    setResult({ id: action.id, ...res.data });
    setLoading(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif font-bold text-white text-[20px] mb-1">Google Workspace</h3>
        <p className="font-sans text-[13px] text-white/50">Genera documentos y hojas de cálculo automáticos vinculados a tu Google Drive.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {actions.map(a => {
          const Icon = a.icon;
          const isLoading = loading === a.id;
          const hasResult = result?.id === a.id && result?.success;
          return (
            <div key={a.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center shadow-md`}>
                  <Icon size={18} className="text-white" />
                </div>
                <div>
                  <h4 className="font-sans text-[14px] font-bold text-white">{a.label}</h4>
                </div>
              </div>
              <p className="font-sans text-[12px] text-white/50 leading-relaxed">{a.description}</p>
              {a.note && <p className="font-sans text-[11px] text-ndfm-gold/60 italic">{a.note}</p>}
              {a.fn && (
                <button
                  onClick={() => handleAction(a)}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/25 text-ndfm-gold font-sans font-bold text-[12px] py-2.5 rounded-xl hover:bg-ndfm-gold/20 transition-all disabled:opacity-50"
                >
                  {isLoading ? <><Loader2 size={14} className="animate-spin" /> Generando...</> : "Generar Ahora"}
                </button>
              )}
              {hasResult && (
                <a
                  href={result.documentUrl || result.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-green-500/15 border border-green-500/30 text-green-400 font-sans font-bold text-[12px] py-2.5 rounded-xl hover:bg-green-500/20 transition-all"
                >
                  <ExternalLink size={14} /> Abrir Documento
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}