import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookHeart, Plus, CheckCircle2, ChevronDown, X, Sparkles, Filter, Clock, Heart, Sun, Hand, Loader2, Tag } from "lucide-react";
import { base44 } from "@/api/base44Client";

const TYPES = [
  { id: "peticion", label: "Petición", icon: Hand, gradient: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/25", text: "text-sky-400" },
  { id: "reflexion", label: "Reflexión", icon: BookHeart, gradient: "from-violet-500/20 to-purple-500/10", border: "border-violet-400/25", text: "text-violet-400" },
  { id: "gratitud", label: "Gratitud", icon: Sun, gradient: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/25", text: "text-amber-400" },
  { id: "alabanza", label: "Alabanza", icon: Heart, gradient: "from-rose-500/20 to-pink-500/10", border: "border-rose-400/25", text: "text-rose-400" },
];

const MOODS = [
  { id: "grateful", label: "Agradecido", emoji: "🙏" },
  { id: "hopeful", label: "Esperanzado", emoji: "🌅" },
  { id: "peaceful", label: "En Paz", emoji: "🕊️" },
  { id: "anxious", label: "Ansioso", emoji: "😟" },
  { id: "sad", label: "Triste", emoji: "😢" },
  { id: "joyful", label: "Gozoso", emoji: "😊" },
];

export default function PrayerJournal({ isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ type: "peticion", title: "", text: "", verse_ref: "", mood: "grateful" });
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!open) return;
    const load = async () => {
      setLoading(true);
      const me = await base44.auth.me();
      if (!me) { setLoading(false); return; }
      setUser(me);
      const data = await base44.entities.DiarioOracion.filter({ user_email: me.email }, "-date", 100);
      setEntries(data);
      setLoading(false);
    };
    load();
  }, [open]);

  const handleCreate = async () => {
    if (!form.text.trim() || !user) return;
    const entry = await base44.entities.DiarioOracion.create({
      ...form,
      user_email: user.email,
      date: new Date().toISOString(),
    });
    setEntries([entry, ...entries]);
    setForm({ type: "peticion", title: "", text: "", verse_ref: "", mood: "grateful" });
    setShowForm(false);
  };

  const toggleAnswered = async (entry) => {
    const updated = await base44.entities.DiarioOracion.update(entry.id, { answered: !entry.answered });
    setEntries(entries.map(e => e.id === entry.id ? updated : e));
  };

  const deleteEntry = async (id) => {
    await base44.entities.DiarioOracion.delete(id);
    setEntries(entries.filter(e => e.id !== id));
  };

  const [analyzing, setAnalyzing] = useState(null);
  const analyzeEntry = async (entry) => {
    setAnalyzing(entry.id);
    const moodLabel = MOODS.find(m => m.id === entry.mood)?.label || "";
    const typeLabel = TYPES.find(t => t.id === entry.type)?.label || "";
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Analiza esta reflexión/oración de un creyente y genera etiquetas teológicas y versículos de apoyo.

Tipo: ${typeLabel}
Estado de ánimo: ${moodLabel}
Texto: "${entry.text}"
${entry.verse_ref ? `Versículo relacionado: ${entry.verse_ref}` : ""}

Genera:
1. "tags": 3-4 etiquetas teológicas cortas (ej: "Confianza", "Gratitud", "Provisión", "Sanidad")
2. "verses": 3 referencias bíblicas (solo la referencia, ej: "Salmos 46:1") que se alineen con el contenido y el estado de ánimo

Responde en JSON.`,
      response_json_schema: {
        type: "object",
        properties: {
          tags: { type: "array", items: { type: "string" } },
          verses: { type: "array", items: { type: "string" } }
        }
      }
    });
    const tags = res?.tags || [];
    const verses = res?.verses || [];
    const updated = await base44.entities.DiarioOracion.update(entry.id, {
      ai_tags: JSON.stringify(tags),
      ai_verses: JSON.stringify(verses),
    });
    setEntries(entries.map(e => e.id === entry.id ? { ...e, ai_tags: JSON.stringify(tags), ai_verses: JSON.stringify(verses) } : e));
    setAnalyzing(null);
  };

  const filtered = filter === "all" ? entries : filter === "answered" ? entries.filter(e => e.answered) : entries.filter(e => e.type === filter);
  const answeredCount = entries.filter(e => e.answered).length;

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-sky-500/15 shadow-[0_0_25px_rgba(14,165,233,0.06)]' : 'bg-white border-sky-200/40 shadow-lg'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 3 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/25 to-blue-500/15 border border-sky-400/25 flex items-center justify-center">
            <BookHeart size={18} className="text-sky-400" />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Diario de Oración</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>{entries.length} entradas · {answeredCount} contestadas</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-sky-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <div className="px-6 pb-6 space-y-4">
              {/* Type filter pills */}
              <div className="flex gap-1.5 flex-wrap">
                <button onClick={() => setFilter("all")} className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold transition-all border ${filter === "all" ? 'bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark border-ndfm-gold/50' : isDark ? 'bg-white/5 border-white/8 text-white/40' : 'bg-gray-100 border-gray-200 text-gray-500'}`}>
                  Todos
                </button>
                {TYPES.map(t => {
                  const Icon = t.icon;
                  return (
                    <button key={t.id} onClick={() => setFilter(t.id)} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold transition-all border bg-gradient-to-r ${t.gradient} ${t.border} ${filter === t.id ? `${t.text} shadow-md ring-1 ring-current/20` : `${t.text} opacity-50 hover:opacity-100`}`}>
                      <Icon size={10} /> {t.label}
                    </button>
                  );
                })}
                <button onClick={() => setFilter("answered")} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold transition-all border bg-gradient-to-r from-emerald-500/20 to-teal-500/10 border-emerald-400/25 ${filter === "answered" ? 'text-emerald-400 shadow-md ring-1 ring-current/20' : 'text-emerald-400 opacity-50 hover:opacity-100'}`}>
                  <CheckCircle2 size={10} /> Contestadas
                </button>
              </div>

              {/* New entry button */}
              <button onClick={() => setShowForm(!showForm)} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-sans text-[12px] font-bold bg-gradient-to-r from-sky-500/15 to-blue-500/10 border border-sky-400/30 text-sky-400 hover:from-sky-500/25 transition-all">
                <Plus size={14} /> Nueva Entrada
              </button>

              {/* Form */}
              <AnimatePresence>
                {showForm && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className={`p-4 rounded-2xl border space-y-3 ${isDark ? 'bg-white/[0.03] border-white/8' : 'bg-gray-50 border-gray-100'}`}>
                      {/* Type selector */}
                      <div className="flex gap-1.5">
                        {TYPES.map(t => {
                          const Icon = t.icon;
                          return (
                            <button key={t.id} onClick={() => setForm({ ...form, type: t.id })} className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl border transition-all bg-gradient-to-br ${t.gradient} ${t.border} ${form.type === t.id ? `${t.text} shadow-md` : `${t.text} opacity-40`}`}>
                              <Icon size={14} />
                              <span className="text-[9px] font-bold">{t.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título (opcional)" className={`w-full px-3 py-2 rounded-xl text-[13px] font-sans border outline-none ${isDark ? 'bg-black/30 border-white/10 text-white focus:border-sky-400' : 'bg-white border-gray-200 focus:border-sky-400'}`} />
                      <textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} placeholder="Escribe tu oración, reflexión o gratitud..." rows={3} className={`w-full px-3 py-2 rounded-xl text-[13px] font-sans border outline-none resize-none ${isDark ? 'bg-black/30 border-white/10 text-white focus:border-sky-400' : 'bg-white border-gray-200 focus:border-sky-400'}`} />
                      <input value={form.verse_ref} onChange={e => setForm({ ...form, verse_ref: e.target.value })} placeholder="Versículo relacionado (ej: Salmos 23:1)" className={`w-full px-3 py-2 rounded-xl text-[13px] font-sans border outline-none ${isDark ? 'bg-black/30 border-white/10 text-white focus:border-sky-400' : 'bg-white border-gray-200 focus:border-sky-400'}`} />

                      {/* Mood selector */}
                      <div className="flex gap-1.5 flex-wrap">
                        {MOODS.map(m => (
                          <button key={m.id} onClick={() => setForm({ ...form, mood: m.id })} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-sans transition-all border ${form.mood === m.id ? 'bg-ndfm-gold/20 border-ndfm-gold/40 text-ndfm-gold' : isDark ? 'bg-white/5 border-white/8 text-white/40' : 'bg-gray-100 border-gray-200 text-gray-500'}`}>
                            {m.emoji} {m.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <button onClick={() => setShowForm(false)} className={`px-4 py-2 rounded-xl font-sans text-[12px] font-bold border ${isDark ? 'border-white/10 text-white/50' : 'border-gray-200 text-gray-500'}`}>Cancelar</button>
                        <button onClick={handleCreate} disabled={!form.text.trim()} className="flex-1 px-4 py-2 rounded-xl font-sans text-[12px] font-bold bg-gradient-to-r from-sky-500 to-blue-500 text-white shadow-lg disabled:opacity-40 transition-all">Guardar</button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Entries list */}
              <div className="max-h-[50vh] overflow-y-auto space-y-2 pr-1">
                {loading && <p className={`text-center font-sans text-[12px] py-6 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Cargando...</p>}
                {!loading && filtered.length === 0 && <p className={`text-center font-sans text-[12px] py-6 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Comienza tu diario de oración hoy</p>}
                {filtered.map((e, i) => {
                  const typeInfo = TYPES.find(t => t.id === e.type) || TYPES[0];
                  const TypeIcon = typeInfo.icon;
                  const mood = MOODS.find(m => m.id === e.mood);
                  return (
                    <motion.div key={e.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                      className={`p-4 rounded-xl border transition-colors ${e.answered ? isDark ? 'bg-emerald-500/5 border-emerald-500/15' : 'bg-emerald-50 border-emerald-200/30' : isDark ? 'bg-white/[0.02] border-white/6' : 'bg-gray-50/50 border-gray-100'}`}>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-1 rounded-md bg-gradient-to-br ${typeInfo.gradient} ${typeInfo.border} border`}>
                            <TypeIcon size={11} className={typeInfo.text} />
                          </div>
                          {e.title && <span className={`font-sans text-[12px] font-bold ${isDark ? 'text-white/80' : 'text-gray-800'}`}>{e.title}</span>}
                          {mood && <span className="text-[12px]">{mood.emoji}</span>}
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => toggleAnswered(e)} className={`p-1.5 rounded-full transition-all ${e.answered ? 'text-emerald-400 bg-emerald-500/15' : isDark ? 'text-white/20 hover:text-emerald-400' : 'text-gray-300 hover:text-emerald-400'}`} title={e.answered ? "Marcar pendiente" : "Marcar contestada"}>
                            <CheckCircle2 size={14} />
                          </button>
                          <button onClick={() => deleteEntry(e.id)} className={`p-1.5 rounded-full ${isDark ? 'text-white/15 hover:text-red-400' : 'text-gray-300 hover:text-red-400'} transition-colors`}>
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                      <p className={`font-serif text-[13px] leading-relaxed ${isDark ? 'text-white/65' : 'text-gray-600'}`}>{e.text}</p>
                      {/* AI Tags & Suggested Verses */}
                      {e.ai_tags && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(typeof e.ai_tags === 'string' ? JSON.parse(e.ai_tags) : e.ai_tags).map((tag, ti) => {
                            const TAG_COLORS = ["text-violet-400 bg-violet-500/15 border-violet-500/20", "text-sky-400 bg-sky-500/15 border-sky-500/20", "text-amber-400 bg-amber-500/15 border-amber-500/20", "text-rose-400 bg-rose-500/15 border-rose-500/20", "text-emerald-400 bg-emerald-500/15 border-emerald-500/20"];
                            return <span key={ti} className={`px-2 py-0.5 rounded-full font-sans text-[8px] font-bold border ${TAG_COLORS[ti % TAG_COLORS.length]}`}>{tag}</span>;
                          })}
                        </div>
                      )}
                      {e.ai_verses && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {(typeof e.ai_verses === 'string' ? JSON.parse(e.ai_verses) : e.ai_verses).map((v, vi) => (
                            <span key={vi} className={`px-2 py-0.5 rounded-lg font-sans text-[8px] font-bold ${isDark ? 'bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/20' : 'bg-amber-50 text-amber-600 border border-amber-200/40'}`}>📖 {v}</span>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        {e.verse_ref && <span className={`font-sans text-[9px] font-bold ${typeInfo.text}`}>{e.verse_ref}</span>}
                        <span className={`font-sans text-[9px] ${isDark ? 'text-white/20' : 'text-gray-400'}`}><Clock size={9} className="inline mr-0.5" />{new Date(e.date).toLocaleDateString()}</span>
                        {e.answered && e.answer_note && <span className={`font-sans text-[9px] text-emerald-400`}>✓ {e.answer_note}</span>}
                        {!e.ai_tags && (
                          <button onClick={(ev) => { ev.stopPropagation(); analyzeEntry(e); }} className="font-sans text-[9px] font-bold text-violet-400 hover:text-violet-300 flex items-center gap-0.5">
                            <Sparkles size={9} /> Analizar IA
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}