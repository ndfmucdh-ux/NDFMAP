import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Calendar, Users, DollarSign, ClipboardList, X, Check } from "lucide-react";

const MINISTRIES = [
  "SuperKids", "YouthVerse", "Hijas del Rey", "Hijos del Rey", "Matrimonios",
  "Casas de Vida", "Mentoría", "Guardería", "Voluntarios", "Discipulado", "Adoración"
];

export default function AiEventGenerator({ onEventCreated, onClose }) {
  const [type, setType] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const generate = async () => {
    if (!type.trim()) return;
    setLoading(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un planificador de eventos para la iglesia Nación de Fe Michigan (Awaken Apostolic Network). Genera un plan COMPLETO para un evento de tipo: "${type}".

Incluye todo lo necesario para ejecutar el evento. Responde en español.`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          date_suggestion: { type: "string" },
          time: { type: "string" },
          location: { type: "string" },
          departments: { type: "array", items: { type: "string" } },
          volunteers_needed: { type: "number" },
          budget_estimate: { type: "string" },
          tasks: { type: "array", items: { type: "object", properties: { task: { type: "string" }, responsible: { type: "string" } } } },
          equipment: { type: "array", items: { type: "string" } },
          promotion_plan: { type: "string" }
        }
      }
    });
    setResult(res);
    setLoading(false);
  };

  const saveEvent = async () => {
    if (!result) return;
    setSaving(true);
    await base44.entities.Evento.create({
      title: result.title,
      description: result.description,
      date: result.date_suggestion,
      time: result.time,
      location: result.location,
      category: "IA Generado",
      capacity: 200
    });
    // Create tasks
    if (result.tasks) {
      for (const t of result.tasks) {
        await base44.entities.EventoTarea.create({
          evento_id: "latest",
          title: t.task,
          assigned_to: t.responsible,
          status: "pendiente"
        });
      }
    }
    setSaving(false);
    onEventCreated?.();
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[600px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-ndfm-gold" />
            <h3 className="font-serif font-bold text-white text-[18px]">Generar Evento con IA</h3>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        {!result ? (
          <div className="space-y-4">
            <input value={type} onChange={e => setType(e.target.value)} placeholder="Describe el evento (ej: Festival de Niños, Conferencia de Liderazgo...)"
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[14px] text-white focus:border-ndfm-gold outline-none"
              onKeyDown={e => e.key === "Enter" && generate()} />
            <button onClick={generate} disabled={loading || !type.trim()}
              className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl disabled:opacity-40 flex items-center justify-center gap-2">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {loading ? "Generando plan completo..." : "Generar Evento Completo"}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-ndfm-gold/5 border border-ndfm-gold/20 rounded-xl p-4">
              <h4 className="font-serif font-bold text-white text-[16px] mb-1">{result.title}</h4>
              <p className="font-sans text-[12px] text-white/50">{result.description}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                <Calendar size={14} className="text-ndfm-gold mx-auto mb-1" />
                <p className="font-sans text-[10px] text-white/40">Fecha</p>
                <p className="font-sans text-[11px] text-white/70 font-bold">{result.date_suggestion}</p>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                <Users size={14} className="text-sky-400 mx-auto mb-1" />
                <p className="font-sans text-[10px] text-white/40">Voluntarios</p>
                <p className="font-sans text-[11px] text-white/70 font-bold">{result.volunteers_needed}</p>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                <DollarSign size={14} className="text-emerald-400 mx-auto mb-1" />
                <p className="font-sans text-[10px] text-white/40">Presupuesto</p>
                <p className="font-sans text-[11px] text-white/70 font-bold">{result.budget_estimate}</p>
              </div>
            </div>

            {result.departments && (
              <div>
                <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">Departamentos</p>
                <div className="flex flex-wrap gap-1">{result.departments.map((d, i) => <span key={i} className="bg-ndfm-gold/10 text-ndfm-gold px-2 py-0.5 rounded-full font-sans text-[10px] font-bold">{d}</span>)}</div>
              </div>
            )}

            {result.tasks && (
              <div>
                <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">Tareas ({result.tasks.length})</p>
                <div className="space-y-1 max-h-[150px] overflow-y-auto">
                  {result.tasks.map((t, i) => (
                    <div key={i} className="flex items-center gap-2 bg-white/[0.02] rounded-lg p-2">
                      <ClipboardList size={10} className="text-ndfm-gold shrink-0" />
                      <span className="font-sans text-[11px] text-white/60">{t.task}</span>
                      <span className="font-sans text-[9px] text-white/30 ml-auto shrink-0">{t.responsible}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={saveEvent} disabled={saving}
                className="flex-1 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl flex items-center justify-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Guardar Evento
              </button>
              <button onClick={() => setResult(null)} className="bg-white/10 text-white/70 font-sans font-bold text-[13px] px-6 py-3 rounded-xl">Regenerar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}