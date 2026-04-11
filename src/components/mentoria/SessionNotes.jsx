import { useState } from "react";
import { Plus, Calendar, Clock, FileText, ChevronDown } from "lucide-react";

export default function SessionNotes({ sessions, onAdd, isMentor }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: "", notes: "", topics: "", next_steps: "", duration_minutes: 60 });
  const [expandedId, setExpandedId] = useState(null);

  const handleSubmit = () => {
    if (!form.date) return;
    onAdd(form);
    setForm({ date: "", notes: "", topics: "", next_steps: "", duration_minutes: 60 });
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      {isMentor && (
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 font-sans text-[12px] font-bold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
          <Plus size={14} /> Registrar Sesión
        </button>
      )}

      {showForm && (
        <div className="bg-black/20 border border-ndfm-gold/20 rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase mb-1">Fecha</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase mb-1">Duración (min)</label>
              <input type="number" value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: parseInt(e.target.value) || 60 })}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            </div>
          </div>
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase mb-1">Temas Tratados</label>
            <input value={form.topics} onChange={e => setForm({ ...form, topics: e.target.value })} placeholder="Ej: Fe, oración, liderazgo..."
              className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
          </div>
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase mb-1">Notas de la Sesión</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Apuntes, observaciones, progreso..."
              className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none resize-none" />
          </div>
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase mb-1">Próximos Pasos</label>
            <textarea value={form.next_steps} onChange={e => setForm({ ...form, next_steps: e.target.value })} rows={2} placeholder="Tareas para la próxima sesión..."
              className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none resize-none" />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="font-sans text-[11px] text-white/40 hover:text-white px-3 py-2">Cancelar</button>
            <button onClick={handleSubmit} disabled={!form.date} className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-lg font-sans font-bold text-[11px]">Guardar</button>
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <p className="font-sans text-[13px] text-white/25 text-center py-6">No hay sesiones registradas.</p>
      ) : sessions.map(s => (
        <div key={s.id} className="bg-white/3 border border-white/8 rounded-xl overflow-hidden">
          <button onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
            className="w-full flex items-center justify-between p-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-ndfm-gold/15 flex items-center justify-center">
                <Calendar size={14} className="text-ndfm-gold" />
              </div>
              <div>
                <p className="font-sans font-bold text-white text-[12px]">{new Date(s.date).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</p>
                {s.topics && <p className="font-sans text-[10px] text-white/30">{s.topics}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {s.duration_minutes && <span className="font-sans text-[10px] text-white/25 flex items-center gap-1"><Clock size={10} />{s.duration_minutes} min</span>}
              <ChevronDown size={14} className={`text-white/20 transition-transform ${expandedId === s.id ? 'rotate-180' : ''}`} />
            </div>
          </button>
          {expandedId === s.id && (
            <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
              {s.notes && (
                <div>
                  <p className="font-sans text-[10px] text-white/30 uppercase mb-1">Notas</p>
                  <p className="font-serif text-[13px] text-white/60 leading-relaxed">{s.notes}</p>
                </div>
              )}
              {s.next_steps && (
                <div>
                  <p className="font-sans text-[10px] text-ndfm-gold/50 uppercase mb-1">Próximos Pasos</p>
                  <p className="font-serif text-[13px] text-ndfm-gold/70 leading-relaxed">{s.next_steps}</p>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}