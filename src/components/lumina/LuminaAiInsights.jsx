import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";

export default function LuminaAiInsights({ services, memberCount, alertCount, donationTotal }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    const upcoming = services.filter(s => s.date >= new Date().toISOString().slice(0, 10)).length;
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a church operations AI advisor. Analyze these church metrics and provide 3-4 brief, actionable insights in Spanish:

Metrics:
- Members tracked: ${memberCount}
- Upcoming services: ${upcoming}
- Pending pastoral alerts: ${alertCount}
- Total donations: $${donationTotal}
- Services planned this month: ${services.filter(s => s.date?.startsWith(new Date().toISOString().slice(0, 7))).length}

Give practical, encouraging insights about operations health, areas to improve, and opportunities. Keep each insight to 1-2 sentences. Format as JSON.`,
      response_json_schema: {
        type: "object",
        properties: {
          insights: {
            type: "array",
            items: {
              type: "object",
              properties: {
                emoji: { type: "string" },
                title: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },
    });
    setInsights(res.insights);
    setLoading(false);
  };

  if (!insights && !loading) {
    return (
      <button onClick={generate}
        className="w-full bg-gradient-to-br from-purple-500/10 to-indigo-500/8 border border-purple-500/20 rounded-2xl p-5 text-center hover:border-purple-500/35 transition-all group">
        <Sparkles size={22} className="text-purple-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
        <h4 className="font-sans text-[13px] font-bold text-white mb-1">IA Co-Pilot</h4>
        <p className="font-sans text-[10px] text-white/35">Análisis inteligente de tus operaciones</p>
      </button>
    );
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/8 border border-purple-500/20 rounded-2xl p-6 text-center">
        <Loader2 size={22} className="text-purple-400 animate-spin mx-auto mb-2" />
        <p className="font-sans text-[11px] text-white/40">Analizando operaciones...</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-purple-500/8 to-indigo-500/5 border border-purple-500/15 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-purple-400" />
          <h4 className="font-sans text-[12px] font-bold text-purple-300">IA Co-Pilot Insights</h4>
        </div>
        <button onClick={generate} className="text-white/25 hover:text-purple-400 transition-colors">
          <RefreshCw size={13} />
        </button>
      </div>
      <div className="px-4 pb-4 space-y-2.5">
        {insights.map((ins, i) => (
          <div key={i} className="bg-white/3 rounded-xl p-3">
            <p className="font-sans text-[11px] font-bold text-white mb-0.5">{ins.emoji} {ins.title}</p>
            <p className="font-sans text-[10px] text-white/45 leading-relaxed">{ins.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}