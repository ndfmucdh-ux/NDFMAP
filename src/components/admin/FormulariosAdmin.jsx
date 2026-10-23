import { useState, useEffect } from "react";
import { Plus, Trash2, Eye, EyeOff, Edit2, X, Save, Users, FileText, BarChart3, ChevronDown, ChevronUp, CheckCircle, XCircle, Clock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import FormBuilderModal from "./FormBuilderModal";
import PrivateFileLink from "@/components/shared/PrivateFileLink";

const CATEGORIES = ["Eventos", "Voluntariado", "Membresía", "Grupos", "Oración", "Mentoría", "Ministerios", "General"];
const STATUS_STYLES = {
  borrador: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  activo: "bg-green-500/10 text-green-400 border-green-500/30",
  cerrado: "bg-red-500/10 text-red-400 border-red-500/30",
};
const RESP_STYLES = {
  recibida: { icon: Clock, color: "text-yellow-400", bg: "bg-yellow-500/10" },
  en_revision: { icon: Eye, color: "text-blue-400", bg: "bg-blue-500/10" },
  aprobada: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10" },
  rechazada: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10" },
};

export default function FormulariosAdmin() {
  const [forms, setForms] = useState([]);
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingForm, setEditingForm] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [responses, setResponses] = useState({});

  useEffect(() => { loadForms(); }, []);

  const loadForms = async () => {
    const all = await base44.entities.Formulario.list("-created_date", 100);
    setForms(all);
  };

  const loadResponses = async (formId) => {
    if (responses[formId]) return;
    const res = await base44.entities.FormularioRespuesta.filter({ formulario_id: formId }, "-created_date", 200);
    setResponses(prev => ({ ...prev, [formId]: res }));
  };

  const toggleExpand = async (id) => {
    if (expandedId === id) { setExpandedId(null); return; }
    setExpandedId(id);
    await loadResponses(id);
  };

  const handleToggleStatus = async (f) => {
    const next = f.status === "activo" ? "cerrado" : "activo";
    await base44.entities.Formulario.update(f.id, { status: next });
    loadForms();
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este formulario y todas sus respuestas?")) return;
    await base44.entities.Formulario.delete(id);
    loadForms();
  };

  const updateResponseStatus = async (respId, formId, status) => {
    await base44.entities.FormularioRespuesta.update(respId, { status });
    const res = await base44.entities.FormularioRespuesta.filter({ formulario_id: formId }, "-created_date", 200);
    setResponses(prev => ({ ...prev, [formId]: res }));
  };

  const handleSave = async (formData) => {
    if (editingForm) {
      await base44.entities.Formulario.update(editingForm.id, formData);
    } else {
      await base44.entities.Formulario.create(formData);
    }
    setShowBuilder(false);
    setEditingForm(null);
    loadForms();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-bold text-white text-[20px]">Formularios</h2>
        <button onClick={() => { setEditingForm(null); setShowBuilder(true); }}
          className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
          <Plus size={14} /> Nuevo Formulario
        </button>
      </div>

      <div className="space-y-3">
        {forms.map(f => {
          const expanded = expandedId === f.id;
          const resps = responses[f.id] || [];
          return (
            <div key={f.id} className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
              <div className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-sans text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLES[f.status] || STATUS_STYLES.borrador}`}>{f.status}</span>
                    <span className="font-sans text-[10px] text-white/30">{f.category}</span>
                  </div>
                  <h3 className="font-serif font-bold text-white text-[15px] truncate">{f.title}</h3>
                  <p className="font-sans text-[11px] text-white/40 mt-1"><Users size={10} className="inline" /> {f.responses_count || 0} respuestas · {f.fields?.length || 0} campos</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleExpand(f.id)} className="w-8 h-8 rounded-full bg-ndfm-gold/10 flex items-center justify-center text-ndfm-gold hover:bg-ndfm-gold/20">
                    {expanded ? <ChevronUp size={14} /> : <BarChart3 size={14} />}
                  </button>
                  <button onClick={() => handleToggleStatus(f)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10">
                    {f.status === "activo" ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button onClick={() => { setEditingForm(f); setShowBuilder(true); }} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10"><Edit2 size={14} /></button>
                  <button onClick={() => handleDelete(f.id)} className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20"><Trash2 size={14} /></button>
                </div>
              </div>

              {expanded && (
                <div className="border-t border-white/5 p-4">
                  {resps.length === 0 ? (
                    <p className="font-sans text-[12px] text-white/25 text-center py-6">Sin respuestas aún</p>
                  ) : (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {resps.map(r => {
                        const st = RESP_STYLES[r.status] || RESP_STYLES.recibida;
                        const StIcon = st.icon;
                        return (
                          <div key={r.id} className="bg-black/20 border border-white/5 rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <p className="font-sans text-[13px] font-bold text-white">{r.user_name || r.user_email}</p>
                                <p className="font-sans text-[10px] text-white/30">{r.user_email} · {new Date(r.created_date).toLocaleDateString()}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`${st.bg} ${st.color} font-sans text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1`}>
                                  <StIcon size={10} /> {r.status}
                                </span>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {Object.entries(r.data || {}).map(([key, val]) => (
                                <div key={key} className="bg-white/3 rounded-lg px-3 py-2">
                                  <p className="font-sans text-[10px] text-white/30 mb-0.5">{key}</p>
                                  <p className="font-sans text-[12px] text-white/70">{String(val).startsWith("http") || f.fields?.some(fd => fd.label === key && fd.type === "file") ? <PrivateFileLink value={val} className="text-ndfm-gold underline" /> : val || "—"}</p>
                                </div>
                              ))}
                            </div>
                            <div className="flex gap-2 mt-3">
                              {["recibida", "en_revision", "aprobada", "rechazada"].map(s => (
                                <button key={s} onClick={() => updateResponseStatus(r.id, f.id, s)}
                                  className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold border transition-all ${r.status === s ? `${RESP_STYLES[s].bg} ${RESP_STYLES[s].color} border-current` : 'bg-white/3 text-white/25 border-white/5 hover:text-white/50'}`}>
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {forms.length === 0 && <div className="text-center py-12 bg-white/5 rounded-2xl"><p className="font-sans text-[13px] text-white/30">No hay formularios creados aún.</p></div>}
      </div>

      {showBuilder && <FormBuilderModal initial={editingForm} onSave={handleSave} onClose={() => { setShowBuilder(false); setEditingForm(null); }} />}
    </div>
  );
}