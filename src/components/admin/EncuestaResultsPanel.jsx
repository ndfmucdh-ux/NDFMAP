import { useState, useEffect } from "react";
import { ArrowLeft, Users, BarChart3, RefreshCw, Download } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#D1AB5C", "#6C9EFF", "#FF6B6B", "#4ECDC4", "#A78BFA", "#F97316", "#22D3EE"];

export default function EncuestaResultsPanel({ encuesta, onBack }) {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadResponses(); }, []);

  const loadResponses = async () => {
    setLoading(true);
    const all = await base44.entities.RespuestaEncuesta.filter({ encuesta_id: encuesta.id }, "-created_date", 500);
    setResponses(all);
    setLoading(false);
  };

  const questions = encuesta.questions || [];

  const getChartData = (qIndex, question) => {
    const answersForQ = responses.map(r => (r.answers || []).find(a => a.question_index === qIndex)?.answer).filter(Boolean);

    if (question.type === "opcion_multiple") {
      const counts = {};
      (question.options || []).forEach(o => { counts[o] = 0; });
      answersForQ.forEach(a => { counts[a] = (counts[a] || 0) + 1; });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }

    if (question.type === "escala") {
      const counts = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
      answersForQ.forEach(a => { counts[a] = (counts[a] || 0) + 1; });
      const avg = answersForQ.length > 0 ? (answersForQ.reduce((s, a) => s + Number(a), 0) / answersForQ.length).toFixed(1) : "0";
      return { bars: Object.entries(counts).map(([name, value]) => ({ name: `★${name}`, value })), avg };
    }

    return answersForQ;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="flex items-center gap-2 font-sans text-[12px] font-bold text-white/40 hover:text-ndfm-gold transition-colors">
          <ArrowLeft size={16} /> Volver
        </button>
        <div className="flex-1">
          <h2 className="font-serif font-bold text-white text-[20px]">{encuesta.title}</h2>
          <p className="font-sans text-[12px] text-white/40">{encuesta.category} · {responses.length} respuestas</p>
        </div>
        <button onClick={loadResponses} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white"><RefreshCw size={16} /></button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-ndfm-surface border border-white/8 rounded-xl p-4 text-center">
          <Users size={18} className="text-ndfm-gold mx-auto mb-2" />
          <p className="font-serif font-black text-white text-[24px]">{responses.length}</p>
          <p className="font-sans text-[10px] text-white/40">Respuestas</p>
        </div>
        <div className="bg-ndfm-surface border border-white/8 rounded-xl p-4 text-center">
          <BarChart3 size={18} className="text-ndfm-gold mx-auto mb-2" />
          <p className="font-serif font-black text-white text-[24px]">{questions.length}</p>
          <p className="font-sans text-[10px] text-white/40">Preguntas</p>
        </div>
        <div className="bg-ndfm-surface border border-white/8 rounded-xl p-4 text-center">
          <p className="font-sans text-[10px] text-white/40 mb-1">Estado</p>
          <p className={`font-sans font-bold text-[14px] ${encuesta.status === "activa" ? "text-green-400" : encuesta.status === "cerrada" ? "text-red-400" : "text-yellow-400"}`}>{encuesta.status}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-6">
          {questions.map((q, qi) => {
            const data = getChartData(qi, q);

            return (
              <div key={qi} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
                <div className="flex items-start gap-3 mb-4">
                  <span className="font-sans text-[11px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-2 py-1 rounded-lg">P{qi + 1}</span>
                  <h4 className="font-serif font-bold text-white text-[15px]">{q.text}</h4>
                </div>

                {q.type === "opcion_multiple" && Array.isArray(data) && (
                  <div className="flex gap-4 flex-col md:flex-row">
                    <div className="flex-1 h-[200px]">
                      <ResponsiveContainer>
                        <BarChart data={data}>
                          <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} />
                          <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} />
                          <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: 12 }} />
                          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="w-[160px] h-[160px] hidden md:block">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie data={data.filter(d => d.value > 0)} dataKey="value" cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: 12 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {q.type === "escala" && data.bars && (
                  <div>
                    <div className="text-center mb-3">
                      <span className="font-serif font-black text-ndfm-gold text-[32px]">{data.avg}</span>
                      <span className="font-sans text-[12px] text-white/40 ml-2">/ 5 promedio</span>
                    </div>
                    <div className="h-[160px]">
                      <ResponsiveContainer>
                        <BarChart data={data.bars}>
                          <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} />
                          <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} />
                          <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: 12 }} />
                          <Bar dataKey="value" fill="#D1AB5C" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {q.type === "texto_libre" && Array.isArray(data) && (
                  <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar">
                    {data.length === 0 ? (
                      <p className="font-sans text-[12px] text-white/30 text-center py-4">Sin respuestas aún</p>
                    ) : data.map((answer, i) => (
                      <div key={i} className="bg-black/20 border border-white/5 rounded-xl px-4 py-3">
                        <p className="font-sans text-[13px] text-white/70">{answer}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}