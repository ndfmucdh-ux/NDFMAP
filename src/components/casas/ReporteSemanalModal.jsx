import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, Save, Users, UserPlus, Heart, BookOpen, DollarSign, FileText, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ReporteSemanalModal({ casa, user, onClose, onSaved }) {
  const [form, setForm] = useState({
    attendance_count: 0,
    new_visitors: 0,
    new_converts: 0,
    offering_amount: 0,
    topic_studied: "",
    prayer_requests: "",
    testimonies: "",
    notes: "",
    attendees: [],
  });
  const [attendeeName, setAttendeeName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const addAttendee = () => {
    if (!attendeeName.trim()) return;
    setForm({ ...form, attendees: [...form.attendees, attendeeName.trim()], attendance_count: form.attendees.length + 1 });
    setAttendeeName("");
  };

  const removeAttendee = (idx) => {
    const updated = form.attendees.filter((_, i) => i !== idx);
    setForm({ ...form, attendees: updated, attendance_count: updated.length });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.entities.ReporteCasaVida.create({
        ...form,
        casa_id: casa.id,
        casa_name: casa.name,
        leader_email: user.email,
        date: new Date().toISOString().split("T")[0],
        attendance_count: form.attendees.length || form.attendance_count,
      });

      // Notify pastoral if there are prayer requests or new converts
      if (form.prayer_requests || form.new_converts > 0) {
        await base44.entities.Notificacion.create({
          title: `📋 Reporte Semanal: ${casa.name}`,
          message: `Asistencia: ${form.attendees.length || form.attendance_count} | Nuevos: ${form.new_converts} convertidos, ${form.new_visitors} visitantes${form.prayer_requests ? `\n🙏 Peticiones: ${form.prayer_requests.substring(0, 100)}` : ""}`,
          type: "grupo",
          date: new Date().toISOString(),
          read: false,
          user_email: "",
          segment: "pastoral",
          sent_by: user.email,
        });
      }

      setSaved(true);
      setTimeout(() => { onSaved?.(); }, 1500);
    } catch (e) {
      console.error(e);
      toast.error("No se pudo enviar el reporte. Intenta de nuevo.");
    }
    setSaving(false);
  };

  if (saved) {
    return (
      <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-ndfm-surface border border-green-500/30 rounded-3xl p-10 max-w-[400px] text-center shadow-2xl" onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center mx-auto mb-4">
            <Save size={32} className="text-green-400" />
          </div>
          <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Reporte Enviado!</h3>
          <p className="font-sans text-white/50 text-[13px]">El equipo pastoral ha sido notificado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[520px] max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 z-10 bg-ndfm-surface rounded-t-3xl p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-white text-[18px]">Reporte Semanal</h3>
            <p className="font-sans text-[11px] text-ndfm-gold">{casa.name} — {new Date().toLocaleDateString()}</p>
          </div>
          <button onClick={onClose} className="p-2 text-white/40 hover:text-white rounded-full hover:bg-white/10"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 gap-3">
            <StatInput icon={UserPlus} label="Visitantes Nuevos" value={form.new_visitors} onChange={v => setForm({ ...form, new_visitors: v })} color="blue" />
            <StatInput icon={Heart} label="Nuevos Convertidos" value={form.new_converts} onChange={v => setForm({ ...form, new_converts: v })} color="green" />
            <StatInput icon={DollarSign} label="Ofrenda ($)" value={form.offering_amount} onChange={v => setForm({ ...form, offering_amount: v })} color="gold" decimal />
            <StatInput icon={Users} label="Asistencia Total" value={form.attendees.length || form.attendance_count} onChange={v => setForm({ ...form, attendance_count: v })} color="purple" />
          </div>

          {/* Attendance List */}
          <div className="bg-black/20 border border-white/5 rounded-2xl p-4">
            <h4 className="font-sans font-bold text-[12px] text-white/70 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users size={14} className="text-ndfm-gold" /> Lista de Asistencia
            </h4>
            <div className="flex gap-2 mb-3">
              <input
                value={attendeeName}
                onChange={e => setAttendeeName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addAttendee()}
                placeholder="Nombre del asistente..."
                className="flex-1 px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none"
              />
              <button onClick={addAttendee} disabled={!attendeeName.trim()} className="px-3 py-2.5 bg-ndfm-gold/20 text-ndfm-gold rounded-xl hover:bg-ndfm-gold hover:text-ndfm-dark disabled:opacity-30 transition-colors">
                <Plus size={16} />
              </button>
            </div>
            {form.attendees.length > 0 && (
              <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto">
                {form.attendees.map((name, i) => (
                  <span key={i} className="flex items-center gap-1.5 bg-white/5 border border-white/10 text-white/70 font-sans text-[11px] pl-3 pr-1.5 py-1 rounded-full">
                    {name}
                    <button onClick={() => removeAttendee(i)} className="p-0.5 text-red-400/60 hover:text-red-400 rounded-full"><Trash2 size={10} /></button>
                  </span>
                ))}
              </div>
            )}
            {form.attendees.length === 0 && <p className="font-sans text-[11px] text-white/25 text-center py-2">Agrega los nombres de quienes asistieron</p>}
          </div>

          {/* Topic */}
          <div>
            <label className="flex items-center gap-2 font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">
              <BookOpen size={12} className="text-ndfm-gold" /> Tema Estudiado
            </label>
            <input
              value={form.topic_studied}
              onChange={e => setForm({ ...form, topic_studied: e.target.value })}
              placeholder="¿Qué tema o pasaje estudiaron esta semana?"
              className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none"
            />
          </div>

          {/* Prayer Requests */}
          <div>
            <label className="flex items-center gap-2 font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">
              <Heart size={12} className="text-red-400" /> Peticiones Especiales
            </label>
            <textarea
              value={form.prayer_requests}
              onChange={e => setForm({ ...form, prayer_requests: e.target.value })}
              placeholder="Peticiones de oración del grupo..."
              rows={3}
              className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none"
            />
          </div>

          {/* Testimonies */}
          <div>
            <label className="flex items-center gap-2 font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">
              <FileText size={12} className="text-green-400" /> Testimonios
            </label>
            <textarea
              value={form.testimonies}
              onChange={e => setForm({ ...form, testimonies: e.target.value })}
              placeholder="¿Algún testimonio para compartir?"
              rows={2}
              className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none"
            />
          </div>

          {/* Notes */}
          <textarea
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Notas adicionales para el equipo pastoral..."
            rows={2}
            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none"
          />
        </div>

        {/* Submit */}
        <div className="sticky bottom-0 bg-ndfm-surface rounded-b-3xl p-5 border-t border-white/10">
          <button onClick={handleSave} disabled={saving || form.attendance_count === 0 && form.attendees.length === 0} className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> Enviar Reporte Semanal</>}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatInput({ icon: Icon, label, value, onChange, color, decimal }) {
  const colors = {
    blue: "border-blue-400/30 text-blue-400",
    green: "border-green-400/30 text-green-400",
    gold: "border-ndfm-gold/30 text-ndfm-gold",
    purple: "border-purple-400/30 text-purple-400",
  };
  return (
    <div className={`bg-black/20 border ${colors[color]} rounded-xl p-3 text-center`}>
      <Icon size={16} className="mx-auto mb-1.5" />
      <input
        type="number"
        step={decimal ? "0.01" : "1"}
        min="0"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full text-center bg-transparent text-white font-serif font-bold text-[22px] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <p className="font-sans text-[8px] uppercase tracking-wider opacity-70 mt-0.5">{label}</p>
    </div>
  );
}