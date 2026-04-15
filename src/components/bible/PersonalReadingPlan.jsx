import { useState, useEffect } from "react";
import { BookOpen, Target, CheckCircle2, Plus, Trash2, X, Trophy } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PersonalReadingPlan({ isDark, bgCard, bgInput, BOOKS, onNavigate }) {
  const [plans, setPlans] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", daily_chapters: 1, book_ids: [] });

  useEffect(() => {
    base44.auth.me().then(me => {
      if (me?.personal_reading_plans) {
        try { setPlans(JSON.parse(me.personal_reading_plans)); } catch {}
      }
    }).catch(() => {});
  }, []);

  const savePlans = async (newPlans) => {
    setPlans(newPlans);
    try { await base44.auth.updateMe({ personal_reading_plans: JSON.stringify(newPlans) }); } catch {}
  };

  const handleCreate = () => {
    if (!form.name.trim() || form.book_ids.length === 0) return;
    const totalChapters = form.book_ids.reduce((acc, id) => acc + (BOOKS.find(b => b.id === id)?.chapters || 0), 0);
    const totalDays = Math.ceil(totalChapters / form.daily_chapters);
    const newPlan = {
      id: Date.now().toString(),
      name: form.name,
      daily_chapters: form.daily_chapters,
      book_ids: form.book_ids,
      total_chapters: totalChapters,
      total_days: totalDays,
      completed_chapters: [],
      started: new Date().toISOString(),
    };
    savePlans([...plans, newPlan]);
    setShowCreate(false);
    setForm({ name: "", daily_chapters: 1, book_ids: [] });
  };

  const markChapterDone = (planId, bookId, chapter) => {
    const key = `${bookId}-${chapter}`;
    const updated = plans.map(p => {
      if (p.id !== planId) return p;
      const done = p.completed_chapters.includes(key) ? p.completed_chapters.filter(c => c !== key) : [...p.completed_chapters, key];
      return { ...p, completed_chapters: done };
    });
    savePlans(updated);
  };

  const deletePlan = (planId) => {
    if (!confirm("¿Eliminar este plan?")) return;
    savePlans(plans.filter(p => p.id !== planId));
  };

  const toggleBook = (bookId) => {
    setForm(f => ({
      ...f,
      book_ids: f.book_ids.includes(bookId) ? f.book_ids.filter(id => id !== bookId) : [...f.book_ids, bookId]
    }));
  };

  return (
    <div className={`${bgCard} rounded-3xl p-6 shadow-sm border transition-colors`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-bold text-[16px] flex items-center gap-2"><Target size={16} className="text-ndfm-gold" /> Mi Plan de Lectura</h3>
        <button onClick={() => setShowCreate(!showCreate)} className="p-2 rounded-lg bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold/20 transition-colors">
          <Plus size={14} />
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="mb-4 p-4 bg-black/10 rounded-2xl border border-white/5 space-y-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre del plan (ej: Evangelios en 30 días)" className={`w-full px-3 py-2 rounded-lg text-[13px] font-sans border outline-none ${bgInput}`} />
          <div>
            <label className="font-sans text-[10px] text-white/40 uppercase tracking-wider block mb-2">Capítulos por día</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} onClick={() => setForm({ ...form, daily_chapters: n })}
                  className={`w-9 h-9 rounded-lg font-sans font-bold text-[13px] transition-colors ${form.daily_chapters === n ? 'bg-ndfm-gold text-ndfm-dark' : isDark ? 'bg-white/5 text-white/60' : 'bg-gray-100 text-gray-600'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="font-sans text-[10px] text-white/40 uppercase tracking-wider block mb-2">Libros a leer</label>
            <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto">
              {BOOKS.map(b => (
                <button key={b.id} onClick={() => toggleBook(b.id)}
                  className={`px-2.5 py-1 rounded-lg font-sans text-[10px] font-bold transition-colors ${form.book_ids.includes(b.id) ? 'bg-ndfm-gold text-ndfm-dark' : isDark ? 'bg-white/5 text-white/50' : 'bg-gray-100 text-gray-500'}`}>
                  {b.name}
                </button>
              ))}
            </div>
          </div>
          {form.book_ids.length > 0 && (
            <p className="font-sans text-[11px] text-ndfm-gold">
              {form.book_ids.reduce((a, id) => a + (BOOKS.find(b => b.id === id)?.chapters || 0), 0)} capítulos → ~{Math.ceil(form.book_ids.reduce((a, id) => a + (BOOKS.find(b => b.id === id)?.chapters || 0), 0) / form.daily_chapters)} días
            </p>
          )}
          <button onClick={handleCreate} disabled={!form.name.trim() || form.book_ids.length === 0}
            className="w-full py-2.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] rounded-xl disabled:opacity-40 hover:bg-ndfm-gold-light transition-colors">
            Crear Plan
          </button>
        </div>
      )}

      {/* Plans list */}
      {plans.length === 0 && !showCreate && (
        <p className="font-sans text-[12px] text-white/40">Crea un plan personalizado para tu lectura bíblica diaria.</p>
      )}
      <div className="space-y-3">
        {plans.map(plan => {
          const pct = plan.total_chapters > 0 ? Math.round((plan.completed_chapters.length / plan.total_chapters) * 100) : 0;
          const isComplete = pct >= 100;
          return (
            <div key={plan.id} className={`p-4 rounded-2xl border ${isDark ? 'bg-white/3 border-white/8' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {isComplete ? <Trophy size={14} className="text-ndfm-gold" /> : <BookOpen size={14} className="text-ndfm-gold" />}
                  <span className="font-sans font-bold text-[13px]">{plan.name}</span>
                </div>
                <button onClick={() => deletePlan(plan.id)} className="text-red-400/50 hover:text-red-400 p-1"><Trash2 size={12} /></button>
              </div>
              <div className="h-2 rounded-full overflow-hidden mb-2" style={{ background: isDark ? 'rgba(255,255,255,0.08)' : '#e5e5e5' }}>
                <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-sans text-[10px] text-white/40">{plan.completed_chapters.length}/{plan.total_chapters} caps · {pct}%</span>
                <span className="font-sans text-[10px] text-ndfm-gold">{plan.daily_chapters} cap/día</span>
              </div>
              {/* Quick chapter checklist for the next book */}
              <div className="mt-3 flex flex-wrap gap-1">
                {plan.book_ids.slice(0, 2).map(bookId => {
                  const bk = BOOKS.find(b => b.id === bookId);
                  if (!bk) return null;
                  return Array.from({ length: Math.min(bk.chapters, 10) }).map((_, ci) => {
                    const ch = ci + 1;
                    const key = `${bookId}-${ch}`;
                    const done = plan.completed_chapters.includes(key);
                    return (
                      <button key={key} onClick={() => done ? markChapterDone(plan.id, bookId, ch) : (() => { markChapterDone(plan.id, bookId, ch); if (onNavigate) onNavigate(bk, ch); })()}
                        className={`w-7 h-7 rounded-md font-sans text-[10px] font-bold transition-all ${done ? 'bg-ndfm-gold text-ndfm-dark' : isDark ? 'bg-white/5 text-white/40 hover:bg-white/10' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                        title={`${bk.name} ${ch}`}>
                        {ch}
                      </button>
                    );
                  });
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}