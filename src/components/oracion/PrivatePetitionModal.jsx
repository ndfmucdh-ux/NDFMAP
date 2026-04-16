import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, Send, Lock, Heart } from "lucide-react";

const CATEGORIES = ["Sanidad", "Familia", "Trabajo", "Fe", "Finanzas", "Relaciones", "Urgente", "Otros"];

export default function PrivatePetitionModal({ user, onClose }) {
  const [form, setForm] = useState({ category: "Sanidad", text: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!form.text.trim()) return;
    setSending(true);

    // Create the petition as private notification to pastoral team
    await base44.entities.Notificacion.create({
      title: `🙏 Petición Privada de ${user.full_name || user.email}`,
      message: `[${form.category}] ${form.text}`,
      type: "mentoria",
      date: new Date().toISOString(),
      read: false,
      user_email: "", // empty = visible to admins
      segment: "pastoral",
      sent_by: user.email,
    });

    // Also create a private MensajeOracion record for tracking
    await base44.entities.PeticionOracion.create({
      nombre: user.full_name || "Miembro",
      categoria: form.category,
      texto: form.text,
      anonimo: false,
      praying_count: 0,
    });

    setSending(false);
    setSent(true);
    setTimeout(() => { onClose(); }, 2000);
  };

  if (sent) {
    return (
      <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-ndfm-surface border border-green-500/30 rounded-3xl p-10 max-w-[420px] text-center shadow-2xl" onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center mx-auto mb-4">
            <Heart size={32} className="text-green-400" />
          </div>
          <h3 className="font-serif font-bold text-white text-[22px] mb-2">Petición Enviada</h3>
          <p className="font-sans text-white/50 text-[13px]">Nuestro equipo pastoral recibirá tu petición y estará orando contigo.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[480px] shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-2">
            <Lock size={16} className="text-red-400" />
            <h3 className="font-serif font-bold text-white text-[18px]">Petición Privada</h3>
          </div>
          <button onClick={onClose} className="p-2 text-white/40 hover:text-white rounded-full hover:bg-white/10"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="bg-red-500/5 border border-red-500/15 rounded-xl p-3">
            <p className="font-sans text-[11px] text-red-300/80 flex items-center gap-1.5">
              <Lock size={10} /> Solo el equipo pastoral verá esta petición. Tu información es confidencial.
            </p>
          </div>
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-2">Categoría</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setForm({ ...form, category: c })} className={`font-sans text-[11px] font-bold px-3 py-1.5 rounded-full transition-colors ${form.category === c ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50 border border-white/10 hover:bg-white/10"}`}>{c}</button>
              ))}
            </div>
          </div>
          <textarea
            value={form.text}
            onChange={e => setForm({ ...form, text: e.target.value })}
            placeholder="Comparte tu petición con confianza. Nuestros líderes orarán por ti..."
            rows={5}
            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif text-[14px] focus:border-ndfm-gold outline-none resize-none placeholder:text-white/25"
          />
          <button onClick={handleSend} disabled={sending || !form.text.trim()} className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
            {sending ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Send size={16} /> Enviar al Equipo Pastoral</>}
          </button>
        </div>
      </div>
    </div>
  );
}