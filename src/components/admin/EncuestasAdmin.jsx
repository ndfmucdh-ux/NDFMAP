import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { Plus, BarChart3, Trash2, Eye, EyeOff, Edit2, X, Save, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import EncuestaResultsPanel from "./EncuestaResultsPanel";
import AiEncuestaGenerator from "../ai/AiEncuestaGenerator";

const CATEGORIES = ["Mensaje", "Necesidades", "Evento", "General", "Liderazgo"];
const Q_TYPES = [
  { value: "opcion_multiple", label: "Opción Múltiple" },
  { value: "escala", label: "Escala 1-5" },
  { value: "texto_libre", label: "Texto Libre" },
];

export default function EncuestasAdmin() {
  const [encuestas, setEncuestas] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewResults, setViewResults] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", category: "General", questions: [{ text: "", type: "opcion_multiple", options: ["", ""] }], status: "borrador" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const all = await base44.entities.Encuesta.list("-created_date", 100);
    setEncuestas(all);
  };

  const handleSave = async () => {
    if (!form.title || form.questions.some(q => !q.text)) return;
    setSaving(true);
    const cleaned = { ...form, questions: form.questions.map(q => ({ ...q, options: q.type === "opcion_multiple" ? q.options.filter(o => o.trim()) : [] })) };
    if (editingId) {
      await base44.entities.Encuesta.update(editingId, cleaned);
    } else {
      await base44.entities.Encuesta.create(cleaned);
    }
    setShowForm(false);
    setEditingId(null);
    setForm({ title: "", description: "", category: "General", questions: [{ text: "", type: "opcion_multiple", options: ["", ""] }], status: "borrador" });
    loadData();
    setSaving(false);
  };

  const handleEdit = (e) => {
    setForm({ title: e.title, description: e.description || "", category: e.category, questions: e.questions || [], status: e.status });
    setEditingId(e.id);
    setShowForm(true);
  };

  const handleToggleStatus = async (e) => {
    const next = e.status === "activa" ? "cerrada" : "activa";
    await base44.entities.Encuesta.update(e.id, { status: next });
    loadData();
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar esta encuesta?")) return;
    await base44.entities.Encuesta.delete(id);
    loadData();
  };

  const addQuestion = () => setForm({ ...form, questions: [...form.questions, { text: "", type: "opcion_multiple", options: ["", ""] }] });
  const removeQuestion = (i) => setForm({ ...form, questions: form.questions.filter((_, idx) => idx !== i) });
  const updateQuestion = (i, field, val) => {
    const qs = [...form.questions];
    qs[i] = { ...qs[i], [field]: val };
    setForm({ ...form, questions: qs });
  };
  const addOption = (qi) => {
    const qs = [...form.questions];
    qs[qi] = { ...qs[qi], options: [...(qs[qi].options || []), ""] };
    setForm({ ...form, questions: qs });
  };
  const updateOption = (qi, oi, val) => {
    const qs = [...form.questions];
    qs[qi].options[oi] = val;
    setForm({ ...form, questions: qs });
  };

  if (viewResults) return <EncuestaResultsPanel encuesta={viewResults} onBack={() => setViewResults(null)} />;

  const STATUS_STYLES = { borrador: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30", activa: "bg-green-500/10 text-green-400 border-green-500/30", cerrada: "bg-red-500/10 text-red-400 border-red-500/30" };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-bold text-white text-[20px]">Encuestas</h2>
        <button onClick={() => { setForm({ title: "", description: "", category: "General", questions: [{ text: "", type: "opcion_multiple", options: ["", ""] }], status: "borrador" }); setEditingId(null); setShowForm(true); }}
          className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
          <Plus size={14} /> Nueva Encuesta
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {encuestas.map(e => (
          <div key={e.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`font-sans text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLES[e.status] || STATUS_STYLES.borrador}`}>{e.status}</span>
                <span className="font-sans text-[10px] text-white/30">{e.category}</span>
              </div>
              <h3 className="font-serif font-bold text-white text-[15px] truncate">{e.title}</h3>
              <p className="font-sans text-[11px] text-white/40 mt-1">{e.questions?.length || 0} preguntas · <Users size={10} className="inline" /> {e.responses_count || 0} respuestas</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => setViewResults(e)} className="w-8 h-8 rounded-full bg-ndfm-gold/10 flex items-center justify-center text-ndfm-gold hover:bg-ndfm-gold/20"><BarChart3 size={14} /></button>
              <button onClick={() => handleToggleStatus(e)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10">
                {e.status === "activa" ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button onClick={() => handleEdit(e)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10"><Edit2 size={14} /></button>
              <button onClick={() => handleDelete(e.id)} className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {encuestas.length === 0 && (
          <div className="text-center py-12 bg-white/5 rounded-2xl">
            <p className="font-sans text-[13px] text-white/30">No hay encuestas creadas aún.</p>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{editingId ? "Editar" : "Nueva"} Encuesta</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white"><X size={20} /></button>
            </div>

            <div className="space-y-4">
              <AiEncuestaGenerator onGenerated={(data) => setForm({ ...form, title: data.title || form.title, description: data.description || form.description, category: data.category || form.category, questions: data.questions?.length ? data.questions.map(q => ({ text: q.text, type: q.type || "opcion_multiple", options: q.options || ["", ""] })) : form.questions })} />
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título de la encuesta *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif font-bold text-[16px] focus:border-ndfm-gold outline-none" />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción (opcional)" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              
              <div className="flex gap-3">
                <NativeSelect value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  {CATEGORIES.map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
                </NativeSelect>
                <NativeSelect value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  <option value="borrador" className="bg-ndfm-dark">Borrador</option>
                  <option value="activa" className="bg-ndfm-dark">Activa</option>
                  <option value="cerrada" className="bg-ndfm-dark">Cerrada</option>
                </NativeSelect>
              </div>

              <div className="border-t border-white/10 pt-4">
                <h4 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-3">Preguntas</h4>
                {form.questions.map((q, qi) => (
                  <div key={qi} className="bg-black/20 border border-white/5 rounded-xl p-4 mb-3">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-sans text-[11px] font-bold text-ndfm-gold">P{qi + 1}</span>
                      <NativeSelect value={q.type} onChange={e => updateQuestion(qi, "type", e.target.value)} className="px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[11px] outline-none">
                        {Q_TYPES.map(t => <option key={t.value} value={t.value} className="bg-ndfm-dark">{t.label}</option>)}
                      </NativeSelect>
                      {form.questions.length > 1 && <button onClick={() => removeQuestion(qi)} className="ml-auto text-red-400 hover:text-red-300"><Trash2 size={14} /></button>}
                    </div>
                    <input value={q.text} onChange={e => updateQuestion(qi, "text", e.target.value)} placeholder="Texto de la pregunta *" className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none mb-2" />
                    
                    {q.type === "opcion_multiple" && (
                      <div className="space-y-2 ml-4">
                        {(q.options || []).map((opt, oi) => (
                          <input key={oi} value={opt} onChange={e => updateOption(qi, oi, e.target.value)} placeholder={`Opción ${oi + 1}`} className="w-full px-3 py-2 bg-black/20 border border-white/5 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold/50 outline-none" />
                        ))}
                        <button onClick={() => addOption(qi)} className="font-sans text-[11px] text-ndfm-gold hover:text-ndfm-gold-light">+ Agregar opción</button>
                      </div>
                    )}
                  </div>
                ))}
                <button onClick={addQuestion} className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-ndfm-gold/30 font-sans text-[12px] font-bold text-white/50 hover:text-ndfm-gold transition-all">
                  + Agregar Pregunta
                </button>
              </div>

              <button onClick={handleSave} disabled={saving || !form.title} className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
                {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
                {editingId ? "Guardar Cambios" : "Crear Encuesta"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}