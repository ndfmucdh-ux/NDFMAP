import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Lock, Plus, X, Save } from "lucide-react";

export default function DevocionalPrivateNotes({ devocionalId, devocionalTitle }) {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [showInput, setShowInput] = useState(false);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      base44.entities.DevocionalNota.filter({ devocional_id: devocionalId, user_email: user.email }, "-date", 50)
        .then(setNotes).catch(() => {});
    }
  }, [user, devocionalId]);

  const handleSave = async () => {
    if (!text.trim() || !user) return;
    setSaving(true);
    const note = await base44.entities.DevocionalNota.create({
      devocional_id: devocionalId,
      devocional_title: devocionalTitle,
      user_email: user.email,
      text: text.trim(),
      date: new Date().toISOString()
    });
    setNotes([note, ...notes]);
    setText("");
    setShowInput(false);
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar esta nota?")) return;
    await base44.entities.DevocionalNota.delete(id);
    setNotes(notes.filter(n => n.id !== id));
  };

  if (!user) return null;

  return (
    <div className="mt-8 bg-white/[0.03] border border-white/8 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-sans font-bold text-[13px] text-white/70 flex items-center gap-2">
          <Lock size={14} className="text-ndfm-gold" /> Mis Notas Privadas
        </h4>
        <button onClick={() => setShowInput(!showInput)} className="p-1.5 rounded-lg bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold/20 transition-colors">
          {showInput ? <X size={14} /> : <Plus size={14} />}
        </button>
      </div>

      {showInput && (
        <div className="mb-4 flex gap-2">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Escribe tu reflexión privada sobre este devocional..."
            rows={3}
            className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[13px] text-white focus:border-ndfm-gold outline-none resize-none placeholder:text-white/30"
          />
          <button onClick={handleSave} disabled={saving || !text.trim()} className="self-end bg-ndfm-gold text-ndfm-dark px-4 py-2.5 rounded-xl font-sans font-bold text-[12px] disabled:opacity-40 transition-colors hover:bg-ndfm-gold-light">
            <Save size={14} />
          </button>
        </div>
      )}

      {notes.length === 0 && !showInput && (
        <p className="font-sans text-[12px] text-white/30">Aún no has escrito notas para este devocional.</p>
      )}

      <div className="space-y-2">
        {notes.map(n => (
          <div key={n.id} className="bg-black/20 border border-white/5 rounded-xl p-4 group">
            <div className="flex justify-between items-start">
              <p className="font-sans text-[13px] text-white/70 leading-relaxed flex-1">{n.text}</p>
              <button onClick={() => handleDelete(n.id)} className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 ml-2 transition-opacity shrink-0">
                <X size={12} />
              </button>
            </div>
            <span className="font-sans text-[9px] text-white/20 mt-2 block">{new Date(n.date).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}