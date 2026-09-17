import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Heart, Plus, Send } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AnonymousPraiseWall() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const en = lang === 'en';
  const [praises, setPraises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const loadPraises = async () => {
    setPraises(await base44.entities.AnonymousPraise.list("-created_date", 30).catch(() => []));
    setLoading(false);
  };
  useEffect(() => { loadPraises(); }, []);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setSending(true);
    await base44.entities.AnonymousPraise.create({ text: text.trim() });
    setText(""); setShowForm(false); setSending(false);
    loadPraises();
  };

  const handleBless = async (praise) => {
    if (!user || praise.blessed_by?.includes(user.email)) return;
    await base44.entities.AnonymousPraise.update(praise.id, { blessed_count: (praise.blessed_count || 0) + 1, blessed_by: [...(praise.blessed_by || []), user.email] });
    loadPraises();
  };

  return (
    <div className="rounded-2xl border border-calm-line bg-calm-paper p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="font-display text-2xl text-calm-ink">{en ? "Anonymous praise wall" : "Muro anónimo de alabanza"}</h3>
        <button onClick={() => setShowForm(!showForm)} aria-expanded={showForm} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-calm-sage px-4 font-body text-sm font-medium text-calm-paper">
          <Plus size={14} /> {en ? "Praise" : "Alabar"}
        </button>
      </div>

      {showForm && (
        <div className="mb-4 flex gap-2">
          <input value={text} onChange={e => setText(e.target.value)} maxLength={200} onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder={en ? "Write your anonymous praise…" : "Escribe tu alabanza anónima…"} aria-label={en ? "Praise" : "Alabanza"}
            className="flex-1 min-h-11 rounded-xl border border-calm-line bg-calm-bg px-4 font-body text-sm text-calm-ink outline-none focus:border-calm-sage" />
          <button onClick={handleSubmit} disabled={sending || !text.trim()} aria-label={en ? "Send" : "Enviar"} className="min-h-11 min-w-11 rounded-xl bg-calm-ink text-calm-paper flex items-center justify-center disabled:opacity-40"><Send size={16} /></button>
        </div>
      )}

      {loading ? <p role="status" className="font-body text-sm text-calm-muted py-6 text-center">{en ? "Loading…" : "Cargando…"}</p>
        : praises.length === 0 ? <p className="font-body text-sm text-calm-muted py-6 text-center">{en ? "Be the first to share a praise." : "Sé el primero en compartir una alabanza."}</p>
        : (
          <ul className="space-y-2 max-h-[24rem] overflow-y-auto">
            {praises.map(p => {
              const mine = p.blessed_by?.includes(user?.email);
              return (
                <li key={p.id} className="flex items-start gap-3 rounded-xl bg-calm-bg p-3">
                  <p className="flex-1 font-heading text-[15px] leading-relaxed text-calm-ink">“{p.text}”</p>
                  <button onClick={() => handleBless(p)} aria-pressed={mine} aria-label={en ? "Bless" : "Bendecir"}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-body text-xs font-medium ${mine ? "bg-calm-sage/20 text-calm-sage" : "bg-calm-sand text-calm-muted"}`}>
                    <Heart size={13} fill={mine ? "currentColor" : "none"} /> {p.blessed_count || 0}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
    </div>
  );
}