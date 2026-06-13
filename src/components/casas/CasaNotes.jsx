import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, X, Trash2, StickyNote } from "lucide-react";
import { toast } from "sonner";

export default function CasaNotes({ casa, user }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", content: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, [casa.id]);
  const load = async () => {
    const data = await base44.entities.CasaNota.filter({ casa_id: casa.id }, "-created_date", 100);
    // Only show notes authored by current user (private)
    setNotes(data.filter(n => n.author_email === user.email));
    setLoading(false);
  };

  const handleAdd = async () => {
    setSaving(true);
    try {
      await base44.entities.CasaNota.create({ ...form, casa_id: casa.id, author_email: user.email, is_private: true });
      setForm({ title: "", content: "" });
      setShowAdd(false);
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo guardar la nota. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const handleDelete = async (n) => {
    if (!confirm("¿Eliminar esta nota?")) return;
    try {
      await base44.entities.CasaNota.delete(n.id);
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo eliminar la nota.");
    }
  };

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-bold text-white text-[18px]">Notas Personales del Líder</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full"><Plus size={12} /> Nueva Nota</button>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-12 opacity-40">
          <StickyNote size={36} className="text-ndfm-gold mx-auto mb-3" />
          <p className="font-sans text-white/50 text-[13px]">Tus notas privadas aparecerán aquí.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {notes.map(n => (
            <div key={n.id} className="bg-ndfm-surface border border-white/10 rounded-xl p-4 relative group">
              {n.title && <h4 className="font-serif font-bold text-ndfm-gold text-[14px] mb-1">{n.title}</h4>}
              <p className="font-sans text-white/60 text-[12px] whitespace-pre-wrap">{n.content}</p>
              <p className="font-sans text-[9px] text-white/20 mt-2">{new Date(n.created_date).toLocaleDateString()}</p>
              <button onClick={() => handleDelete(n)} className="absolute top-3 right-3 p-1.5 rounded-full bg-red-500/10 text-red-400/50 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12} /></button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl p-5 w-full max-w-[450px]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-serif font-bold text-white text-[16px]">Nueva Nota</h4>
              <button onClick={() => setShowAdd(false)} className="text-white/40"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Título (opcional)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="Escribe tu nota..." rows={5} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <button onClick={handleAdd} disabled={saving || !form.content} className="w-full py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl disabled:opacity-40">{saving ? "Guardando..." : "Guardar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}