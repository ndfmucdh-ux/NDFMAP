import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Sparkles, Heart, Plus, Send } from "lucide-react";

export default function AnonymousPraiseWall() {
  const { user } = useAuth();
  const [praises, setPraises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const loadPraises = async () => {
    const data = await base44.entities.AnonymousPraise.list("-created_date", 30).catch(() => []);
    setPraises(data);
    setLoading(false);
  };

  useEffect(() => { loadPraises(); }, []);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setSending(true);
    await base44.entities.AnonymousPraise.create({ text: text.trim() });
    setText("");
    setShowForm(false);
    setSending(false);
    loadPraises();
  };

  const handleBless = async (praise) => {
    if (!user) return;
    if (praise.blessed_by?.includes(user.email)) return;
    const newBlessedBy = [...(praise.blessed_by || []), user.email];
    await base44.entities.AnonymousPraise.update(praise.id, {
      blessed_count: (praise.blessed_count || 0) + 1,
      blessed_by: newBlessedBy,
    });
    loadPraises();
  };

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-ndfm-gold" />
          <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px]">Muro Anónimo de Alabanza</h3>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1 bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/20 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold hover:bg-ndfm-gold/20 transition-all">
          <Plus size={12} /> Alabar
        </button>
      </div>

      {showForm && (
        <div className="mb-4 flex gap-2">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Escribe tu alabanza anónima..."
            className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 font-sans text-[13px] text-white focus:border-ndfm-gold outline-none"
            maxLength={200}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
          />
          <button onClick={handleSubmit} disabled={sending || !text.trim()} className="bg-ndfm-gold text-ndfm-dark px-4 rounded-xl font-bold text-[12px] disabled:opacity-40 active:scale-95 transition-transform">
            <Send size={14} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-6"><div className="w-5 h-5 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
      ) : praises.length === 0 ? (
        <p className="font-sans text-[12px] text-white/30 text-center py-6">Sé el primero en compartir una alabanza</p>
      ) : (
        <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
          {praises.map(p => (
            <div key={p.id} className="bg-white/[0.03] border border-white/5 rounded-xl p-3 flex items-start gap-3 hover:border-ndfm-gold/15 transition-all">
              <div className="flex-1 min-w-0">
                <p className="font-serif text-[13px] text-white/70 leading-relaxed">"{p.text}"</p>
                <p className="font-sans text-[9px] text-white/25 mt-1">— Anónimo</p>
              </div>
              <button
                onClick={() => handleBless(p)}
                className={`flex items-center gap-1 shrink-0 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all active:scale-95 ${
                  p.blessed_by?.includes(user?.email)
                    ? "bg-rose-500/20 text-rose-400 border border-rose-500/20"
                    : "bg-white/5 text-white/40 border border-white/8 hover:text-rose-400 hover:border-rose-500/20"
                }`}
              >
                <Heart size={11} fill={p.blessed_by?.includes(user?.email) ? "currentColor" : "none"} />
                {p.blessed_count || 0}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}