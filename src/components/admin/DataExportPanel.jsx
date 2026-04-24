import { useState } from "react";
import { Download, FileSpreadsheet, Users, Heart, HandHeart, Music, Home, DollarSign, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

const REPORTS = [
  { key: "all_users", label: "Todos los Usuarios", desc: "Nombres, emails, roles, campus", icon: Users, color: "text-blue-400" },
  { key: "prayer_requests", label: "Peticiones de Oración", desc: "Peticiones, categorías, intercesores", icon: Heart, color: "text-rose-400" },
  { key: "volunteers", label: "Voluntarios", desc: "Turnos, áreas, estados", icon: HandHeart, color: "text-amber-400" },
  { key: "worship_team", label: "Equipo Ministerial", desc: "Miembros, roles, áreas", icon: Music, color: "text-purple-400" },
  { key: "group_members", label: "Miembros de Grupos", desc: "Casas de Vida, roles, contacto", icon: Home, color: "text-emerald-400" },
  { key: "donations", label: "Donaciones", desc: "Montos, proyectos, métodos de pago", icon: DollarSign, color: "text-ndfm-gold" },
];

function downloadCSV(rows, filename) {
  if (!rows || rows.length === 0) { toast.error("No hay datos para exportar"); return; }
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(","),
    ...rows.map(row => headers.map(h => {
      const val = String(row[h] ?? "").replace(/"/g, '""');
      return `"${val}"`;
    }).join(","))
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}_${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export default function DataExportPanel() {
  const [loading, setLoading] = useState(null);

  const handleExport = async (reportKey) => {
    setLoading(reportKey);
    try {
      const res = await base44.functions.invoke("exportGoogleSheets", { report: reportKey });
      downloadCSV(res.data.rows, reportKey);
      toast.success(`${res.data.count} registros exportados`);
    } catch (e) {
      toast.error("Error exportando: " + e.message);
    }
    setLoading(null);
  };

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <FileSpreadsheet size={20} className="text-ndfm-gold" />
        <h3 className="font-serif font-bold text-white text-[18px]">Exportar Datos</h3>
      </div>
      <p className="font-sans text-[12px] text-white/40 mb-5">Descarga reportes en formato CSV para Google Sheets, Excel o cualquier hoja de cálculo.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {REPORTS.map(r => (
          <button
            key={r.key}
            onClick={() => handleExport(r.key)}
            disabled={loading === r.key}
            className="flex items-center gap-3 bg-black/20 border border-white/5 hover:border-ndfm-gold/20 rounded-xl p-4 text-left transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold/10 transition-colors">
              {loading === r.key ? <Loader2 size={18} className="text-ndfm-gold animate-spin" /> : <r.icon size={18} className={r.color} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-bold text-white text-[13px] truncate">{r.label}</p>
              <p className="font-sans text-white/35 text-[10px]">{r.desc}</p>
            </div>
            <Download size={14} className="text-white/20 group-hover:text-ndfm-gold transition-colors shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}