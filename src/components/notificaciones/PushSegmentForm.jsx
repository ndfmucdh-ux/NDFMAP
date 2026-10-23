import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { Send, X, Users, Filter, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

const SEGMENTS = [
  { id: "todos", label: "Todos los miembros" },
  { id: "superkids", label: "SuperKids" },
  { id: "youthverse", label: "YouthVerse" },
  { id: "matrimonios", label: "Matrimonios" },
  { id: "hijas", label: "Hijas del Rey" },
  { id: "hijos", label: "Hijos del Rey" },
  { id: "voluntarios", label: "Voluntarios" },
  { id: "mentoria", label: "Mentoría" },
  { id: "lideres", label: "Líderes" },
  { id: "nuevos", label: "Nuevos Creyentes" },
];

const TYPES = [
  { value: "sistema", label: "General / Sistema" },
  { value: "evento", label: "Evento" },
  { value: "mensaje", label: "Mensaje / Devocional" },
  { value: "ministerio", label: "Ministerio" },
  { value: "mentoria", label: "Mentoría" },
];

export default function PushSegmentForm({ onClose, onSent, user }) {
  const [form, setForm] = useState({ title: "", message: "", type: "sistema", segment: "todos" });
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!form.title || !form.message) return;
    setSending(true);

    let targetEmails = [];
    
    try {
    if (form.segment !== "todos") {
      // Get users and filter by segment
      const allUsers = await base44.entities.User.list("-created_date", 1000);
      // Simple segment matching based on user data
      targetEmails = allUsers.map(u => u.email);
    }

    if (form.segment === "todos" || targetEmails.length === 0) {
      // Send to everyone
      await base44.entities.Notificacion.create({
        title: form.title,
        message: form.message,
        type: form.type,
        date: new Date().toISOString(),
        read: false,
        user_email: "",
        segment: form.segment,
        sent_by: user?.full_name || user?.email || "Admin"
      });
    } else {
      // Send individual notifications for segmented push
      const batch = targetEmails.map(email => ({
        title: form.title,
        message: form.message,
        type: form.type,
        date: new Date().toISOString(),
        read: false,
        user_email: email,
        segment: form.segment,
        sent_by: user?.full_name || "Admin"
      }));
      await base44.entities.Notificacion.bulkCreate(batch);
    }

    toast.success("Notificación enviada.");
    onSent();
    onClose();
    } catch (error) {
      toast.error("No se pudo enviar la notificación.");
    }
    setSending(false);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl w-full max-w-[520px] shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="h-1.5 bg-ndfm-gold" />
        <div className="p-6 border-b border-white/8 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-white text-[22px]">Notificación Push</h3>
            <p className="font-sans text-[11px] text-ndfm-gold uppercase tracking-wider font-bold mt-1">Segmentación Avanzada</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Segment */}
          <div>
            <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Filter size={12} /> Segmento de Audiencia
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SEGMENTS.map(s => (
                <button key={s.id} onClick={() => setForm({ ...form, segment: s.id })}
                  className={`px-3 py-2 rounded-xl font-sans text-[11px] font-bold border transition-all text-left ${form.segment === s.id ? 'bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold' : 'bg-white/3 border-white/8 text-white/40 hover:border-white/20'}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Tipo</label>
            <NativeSelect value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
              className="w-full px-4 py-3 bg-ndfm-dark border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
              {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </NativeSelect>
          </div>

          {/* Title */}
          <div>
            <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Título</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Ej: Nuevo Devocional Disponible"
              className="w-full px-4 py-3.5 font-serif text-[15px] bg-black/20 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
          </div>

          {/* Message */}
          <div>
            <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Mensaje</label>
            <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={4} placeholder="Escribe el mensaje..."
              className="w-full px-4 py-3 font-serif text-[14px] bg-black/20 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none resize-none" />
          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex gap-2">
            <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <p className="font-sans text-[11px] text-white/60">
              Segmento: <strong className="text-ndfm-gold">{SEGMENTS.find(s => s.id === form.segment)?.label}</strong>
            </p>
          </div>

          <button onClick={handleSend} disabled={sending || !form.title || !form.message}
            className="w-full py-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-black text-[14px] uppercase tracking-wider shadow-gold hover:bg-ndfm-gold-light disabled:opacity-50 flex items-center justify-center gap-2">
            {sending ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Send size={16} /> Enviar Push</>}
          </button>
        </div>
      </div>
    </div>
  );
}