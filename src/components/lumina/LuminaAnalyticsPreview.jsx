import { useNavigate } from "react-router-dom";
import { BarChart3, TrendingUp, ChevronRight } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";

export default function LuminaAnalyticsPreview({ attendanceData, donationData }) {
  const navigate = useNavigate();

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between p-4 pb-2 border-b border-white/6">
        <div>
          <h3 className="font-serif font-bold text-white text-[16px]">Analíticas</h3>
          <p className="font-sans text-white/30 text-[10px]">Tendencias de asistencia y ofrendas</p>
        </div>
        <button onClick={() => { navigate("/admin/analisis"); window.scrollTo(0, 0); }} className="font-sans text-[10px] text-ndfm-gold font-bold flex items-center gap-0.5">
          Completo <ChevronRight size={12} />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/5">
        {/* Attendance mini chart */}
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <TrendingUp size={12} className="text-ndfm-gold" />
            <span className="font-sans text-[10px] text-white/40 font-bold">Asistencia</span>
          </div>
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={attendanceData}>
              <defs>
                <linearGradient id="gradAtt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D1AB5C" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#D1AB5C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "white", fontFamily: "DM Sans", fontSize: 10 }} />
              <Area type="monotone" dataKey="asistencia" stroke="#D1AB5C" strokeWidth={2} fill="url(#gradAtt)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donations mini chart */}
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <BarChart3 size={12} className="text-emerald-400" />
            <span className="font-sans text-[10px] text-white/40 font-bold">Donaciones</span>
          </div>
          {donationData.length > 0 ? (
            <div className="space-y-1.5">
              {donationData.slice(0, 4).map(d => (
                <div key={d.name} className="flex items-center gap-2">
                  <span className="font-sans text-[10px] text-white/50 w-20 truncate">{d.name}</span>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500/60 rounded-full" style={{ width: `${Math.min(100, (d.value / Math.max(...donationData.map(x => x.value))) * 100)}%` }} />
                  </div>
                  <span className="font-sans text-[9px] text-white/35 w-14 text-right">${d.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-white/20 font-sans text-[10px] text-center py-4">Sin datos</p>
          )}
        </div>
      </div>
    </div>
  );
}