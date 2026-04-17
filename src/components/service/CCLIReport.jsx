import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Music, Download, FileText, Calendar } from "lucide-react";

export default function CCLIReport({ onClose }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("all");

  useEffect(() => {
    base44.entities.ServicioSemanal.list("-date", 500).then(data => {
      setServices(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const songUsage = useMemo(() => {
    let filtered = services;
    if (dateRange !== "all") {
      const now = new Date();
      const cutoff = new Date();
      if (dateRange === "30") cutoff.setDate(now.getDate() - 30);
      else if (dateRange === "90") cutoff.setDate(now.getDate() - 90);
      else if (dateRange === "365") cutoff.setDate(now.getDate() - 365);
      const cutoffStr = cutoff.toISOString().slice(0, 10);
      filtered = services.filter(s => s.date >= cutoffStr);
    }

    const map = {};
    filtered.forEach(s => {
      (s.worship_songs || []).forEach(song => {
        if (!song.title) return;
        const key = song.title.toLowerCase().trim();
        if (!map[key]) map[key] = { title: song.title, key: song.key || "", count: 0, dates: [] };
        map[key].count++;
        if (s.date) map[key].dates.push(s.date);
      });
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [services, dateRange]);

  const exportCSV = () => {
    const header = "Song Title,Key,Times Used,Dates Used\n";
    const rows = songUsage.map(s => `"${s.title}","${s.key}",${s.count},"${s.dates.join('; ')}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `ccli_report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[210] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl w-full max-w-[600px] max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-white/8">
          <h3 className="font-serif font-bold text-white text-[16px] flex items-center gap-2"><FileText size={16} className="text-ndfm-gold" /> Reporte CCLI</h3>
          <div className="flex items-center gap-2">
            <button onClick={exportCSV} className="flex items-center gap-1 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[10px] px-3 py-1.5 rounded-full"><Download size={12} /> CSV</button>
            <button onClick={onClose} className="text-white/40 hover:text-white text-[13px] font-sans font-bold px-2">✕</button>
          </div>
        </div>

        <div className="flex gap-2 p-4 pb-0">
          {[
            { val: "all", label: "Todo" },
            { val: "30", label: "30 días" },
            { val: "90", label: "90 días" },
            { val: "365", label: "1 año" },
          ].map(r => (
            <button key={r.val} onClick={() => setDateRange(r.val)}
              className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold transition-all ${dateRange === r.val ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/40"}`}>
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
          ) : songUsage.length === 0 ? (
            <p className="text-center text-white/30 font-sans text-[12px] py-8">No se encontraron canciones en el período seleccionado</p>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center px-3 py-2 font-sans text-[9px] font-bold text-white/30 uppercase tracking-wider">
                <span className="flex-1">Canción</span>
                <span className="w-12 text-center">Tono</span>
                <span className="w-12 text-center">Usos</span>
              </div>
              {songUsage.map((s, i) => (
                <div key={i} className="flex items-center px-3 py-2.5 bg-white/2 rounded-xl hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Music size={13} className="text-ndfm-gold shrink-0" />
                    <span className="font-sans text-[12px] text-white truncate">{s.title}</span>
                  </div>
                  <span className="w-12 text-center font-sans text-[11px] text-ndfm-gold font-bold">{s.key || "—"}</span>
                  <span className="w-12 text-center font-sans text-[14px] font-black text-white">{s.count}</span>
                </div>
              ))}
              <p className="font-sans text-[10px] text-white/20 text-center mt-4 pt-3 border-t border-white/5">
                Total: {songUsage.length} canciones únicas · {songUsage.reduce((a, s) => a + s.count, 0)} usos totales
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}