import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Trophy, Star, CheckCircle2, Lock, ChevronRight, Zap, Target, Calendar, Users, Sparkles, X, Plus, Award } from "lucide-react";
import UcdhWatermark from "../components/UcdhWatermark";
import RetoAdminForm from "../components/retos/RetoAdminForm";
import confetti from "canvas-confetti";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const LEVELS = [
  { key: "Semilla", emoji: "🌱", color: "from-emerald-400 to-green-600", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  { key: "Raíz", emoji: "🌿", color: "from-teal-400 to-cyan-600", bg: "bg-teal-500/10", border: "border-teal-500/20" },
  { key: "Árbol", emoji: "🌳", color: "from-amber-400 to-orange-600", bg: "bg-amber-500/10", border: "border-amber-500/20" },
  { key: "Fruto", emoji: "🍇", color: "from-purple-400 to-indigo-600", bg: "bg-purple-500/10", border: "border-purple-500/20" },
];

export default function RetosEspirituales() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [retos, setRetos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progresos, setProgresos] = useState([]);
  const [activeReto, setActiveReto] = useState(null);
  const [activeLevel, setActiveLevel] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [showAdminForm, setShowAdminForm] = useState(false);

  useEffect(() => {
    base44.entities.RetoEspiritual.filter({ active: true }, "-created_date", 100).then(setRetos).catch(() => {}).finally(() => setLoading(false));
    if (user) {
      base44.entities.RetoProgreso.filter({ user_email: user.email }, "-created_date", 200).then(setProgresos).catch(() => {});
    }
    // Leaderboard from completed retos
    base44.entities.RetoProgreso.filter({ status: "completado" }, "-created_date", 100).then(data => {
      const counts = {};
      data.forEach(p => { counts[p.user_email] = (counts[p.user_email] || 0) + 1; });
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
      setLeaderboard(sorted);
    }).catch(() => {});
  }, [user]);

  const getProgress = (retoId) => progresos.find(p => p.reto_id === retoId);

  const handleJoin = async (reto) => {
    if (!user) { base44.auth.redirectToLogin(); return; }
    const prog = await base44.entities.RetoProgreso.create({
      user_email: user.email, reto_id: reto.id, reto_title: reto.title,
      start_date: new Date().toISOString().split("T")[0], completed_days: [], streak: 0, status: "activo"
    });
    setProgresos(prev => [...prev, prog]);
    await base44.entities.RetoEspiritual.update(reto.id, { participants_count: (reto.participants_count || 0) + 1 });
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 }, colors: ["#D1AB5C", "#10B981", "#fff"] });
  };

  const handleCompleteDay = async (prog, dayNum, reto) => {
    if (prog.completed_days?.includes(dayNum)) return;
    const newDays = [...(prog.completed_days || []), dayNum].sort((a, b) => a - b);
    const isComplete = newDays.length >= (reto?.duration_days || 21);
    const updated = await base44.entities.RetoProgreso.update(prog.id, {
      completed_days: newDays, streak: newDays.length,
      status: isComplete ? "completado" : "activo",
      completed_date: isComplete ? new Date().toISOString() : undefined
    });
    setProgresos(prev => prev.map(p => p.id === prog.id ? updated : p));
    if (isComplete) {
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 }, colors: ["#D1AB5C", "#10B981", "#8B5CF6", "#fff"] });
      if (reto?.badge_name) {
        await base44.entities.UserBadge.create({ user_email: user.email, badge_name: reto.badge_name, badge_image_url: reto.badge_image_url || "", earned_date: new Date().toISOString() });
      }
      if (reto?.points_reward) {
        const me = await base44.auth.me();
        await base44.auth.updateMe({ points: (me.points || 0) + reto.points_reward });
      }
    }
  };

  const loadRetos = () => {
    base44.entities.RetoEspiritual.filter({ active: true }, "-created_date", 100).then(setRetos).catch(() => {}).finally(() => setLoading(false));
  };

  const filteredRetos = activeLevel ? retos.filter(r => r.level === activeLevel) : retos;

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <Nav />
      <MobileHeader title="Retos Espirituales" />

      <div className="legacy-page-hero relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="retos-espirituales" icon={Flame}
          defaultTag="RETOS DE FE" defaultTitle="Retos Espirituales"
          defaultSubtitle="Desafíos de 21 y 40 días para fortalecer tu fe. Avanza por niveles, gana insignias y crece espiritualmente."
          defaultImage="https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=1600&q=80" />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 pt-8">
        <MinistryDailyQuest
          ministryId="retos"
          questTitle="Reto Diario"
          questDescription="Completa la tarea de hoy en tu reto espiritual activo"
          xpReward={30}
        />
      </div>
      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 py-10 space-y-10">
        {/* Admin + Level Selector */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {isAdmin && (
            <button onClick={() => setShowAdminForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all shrink-0">
              <Plus size={14} /> Crear Reto
            </button>
          )}
        </div>
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={() => setActiveLevel(null)} className={`min-h-11 px-5 py-2.5 rounded-full font-body text-xs font-semibold transition-colors border ${!activeLevel ? "bg-calm-sage text-calm-paper border-calm-sage" : "bg-calm-paper text-calm-muted border-calm-line hover:border-calm-sage"}`}>
            Todos
          </button>
          {LEVELS.map(l => (
            <button key={l.key} onClick={() => setActiveLevel(activeLevel === l.key ? null : l.key)}
              className={`min-h-11 px-5 py-2.5 rounded-full font-body text-xs font-semibold transition-colors border flex items-center gap-2 ${activeLevel === l.key ? 'bg-calm-sage text-calm-paper border-calm-sage' : 'bg-calm-paper text-calm-muted border-calm-line hover:border-calm-sage'}`}>
              {l.emoji} {l.key}
            </button>
          ))}
        </div>

        {/* Active Retos */}
        {progresos.filter(p => p.status === "activo").length > 0 && (
          <div>
            <h2 className="font-display text-3xl text-calm-ink mb-5 flex items-center gap-2"><Zap size={20} className="text-calm-sage" /> Mis Retos Activos</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {progresos.filter(p => p.status === "activo").map(prog => {
                const reto = retos.find(r => r.id === prog.reto_id);
                if (!reto) return null;
                const pct = Math.round(((prog.completed_days?.length || 0) / reto.duration_days) * 100);
                const lvl = LEVELS.find(l => l.key === reto.level) || LEVELS[0];
                return (
                  <motion.div key={prog.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-calm-paper border border-calm-line rounded-2xl p-5 cursor-pointer hover:border-calm-sage transition-colors"
                    onClick={() => setActiveReto(reto)}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[24px]">{lvl.emoji}</span>
                      <span className={`font-sans text-[11px] font-bold px-3 py-1 rounded-full bg-gradient-to-r ${lvl.color} text-white`}>{reto.level}</span>
                    </div>
                    <h3 className="font-heading font-bold text-calm-ink text-xl mb-1">{reto.title}</h3>
                                         <p className="font-body text-xs text-calm-muted mb-3">Día {prog.completed_days?.length || 0} de {reto.duration_days} · 🔥 Racha: {prog.streak}</p>
                                         <div className="relative h-3 bg-calm-sand rounded-full overflow-hidden">
                      <motion.div className={`h-full bg-gradient-to-r ${lvl.color} rounded-full`}
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: "easeOut" }} />
                    </div>
                    <p className="font-body text-xs text-calm-muted mt-1 text-right">{pct}%</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Retos Grid */}
        <div>
          <h2 className="font-display text-3xl text-calm-ink mb-5 flex items-center gap-2"><Target size={20} className="text-calm-sage" /> Retos Disponibles</h2>
          {loading ? <p role="status" className="py-8 text-calm-muted">Cargando retos…</p> : filteredRetos.length === 0 ? (
            <div className="text-center py-16 bg-calm-paper rounded-2xl border border-calm-line">
                           <Flame size={40} className="text-calm-sage mx-auto mb-3" />
                           <p className="font-body text-sm text-calm-muted">Próximamente nuevos retos</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRetos.map((reto, i) => {
                const lvl = LEVELS.find(l => l.key === reto.level) || LEVELS[0];
                const joined = !!getProgress(reto.id);
                return (
                  <motion.div key={reto.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                    className="bg-calm-paper border border-calm-line rounded-2xl overflow-hidden group hover:border-calm-sage transition-colors relative flex flex-col">
                    <div className="reading-photo-header relative h-[180px] overflow-hidden">
                      <img src={reto.cover_image_url || "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=700&q=80"} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className={`font-sans text-[9px] font-bold px-2.5 py-1 rounded-full bg-gradient-to-r ${lvl.color} text-white shadow-md`}>{lvl.emoji} {reto.level}</span>
                        <span className="font-sans text-[9px] font-bold px-2.5 py-1 rounded-full bg-black/50 text-white/80 backdrop-blur-md">{reto.duration_days} días</span>
                      </div>
                      <UcdhWatermark className="absolute bottom-2 right-2" />
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                                           <h3 className="font-heading font-bold text-calm-ink text-xl leading-snug mb-2 line-clamp-2">{reto.title}</h3>
                      <p className="font-body text-xs text-calm-muted line-clamp-2 mb-4">{reto.description}</p>
                      <div className="flex items-center justify-between border-t border-calm-line pt-3 mb-3">
                         <span className="font-body text-xs text-calm-muted flex items-center gap-1"><Users size={10} /> {reto.participants_count || 0}</span>
                        <span className="font-body text-xs text-calm-sage flex items-center gap-1"><Award size={10} /> +{reto.points_reward || 200} pts</span>
                      </div>
                      <button onClick={() => joined ? setActiveReto(reto) : handleJoin(reto)} disabled={joined && getProgress(reto.id)?.status === "completado"}
                                               className="w-full mt-auto min-h-11 rounded-xl font-body font-semibold text-xs transition-colors flex items-center justify-center gap-2 bg-calm-sage text-calm-paper disabled:opacity-60 hover:bg-calm-ink">
                        {joined ? (getProgress(reto.id)?.status === "completado" ? <><Trophy size={14} /> Completado</> : <><CheckCircle2 size={14} /> Continuar</>) : <><Flame size={14} /> Unirme al Reto</>}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Leaderboard */}
        {leaderboard.length > 0 && (
          <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-ndfm-gold/15 rounded-3xl p-6">
            <h2 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2"><Trophy size={18} className="text-ndfm-gold" /> Tabla de Campeones</h2>
            <div className="space-y-2">
              {leaderboard.map(([email, count], i) => (
                <div key={email} className="flex items-center gap-3 bg-white/3 rounded-xl p-3 border border-white/5">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-sans font-black text-[13px] shrink-0 ${i === 0 ? "bg-ndfm-gold text-ndfm-dark" : i === 1 ? "bg-white/20 text-white" : i === 2 ? "bg-amber-700/30 text-amber-400" : "bg-white/5 text-white/40"}`}>
                    {i + 1}
                  </span>
                  <span className="font-sans text-[13px] text-white/70 flex-1 truncate">{email}</span>
                  <span className="font-sans text-[12px] font-bold text-ndfm-gold">{count} retos</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Active Reto Detail Modal */}
      <AnimatePresence>
        {activeReto && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-end lg:items-center justify-center" onClick={() => setActiveReto(null)}>
            <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }}
              className="bg-ndfm-surface border-t lg:border border-ndfm-gold/20 rounded-t-3xl lg:rounded-3xl w-full max-w-[600px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="sticky top-0 bg-ndfm-surface border-b border-white/8 p-4 flex items-center justify-between z-10 rounded-t-3xl">
                <h3 className="font-serif font-bold text-white text-[18px]">{activeReto.title}</h3>
                <button onClick={() => setActiveReto(null)} className="text-white/40 hover:text-white"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                {(activeReto.daily_tasks || []).map((task, i) => {
                  const prog = getProgress(activeReto.id);
                  const done = prog?.completed_days?.includes(task.day || i + 1);
                  return (
                    <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                      className={`border rounded-2xl p-4 transition-all ${done ? "bg-green-500/8 border-green-500/20" : "bg-white/3 border-white/8"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="font-sans text-[10px] text-ndfm-gold font-bold uppercase tracking-wider mb-1">Día {task.day || i + 1}</p>
                          <h4 className="font-serif font-bold text-white text-[15px] mb-1">{task.title}</h4>
                          <p className="font-sans text-[12px] text-white/50">{task.description}</p>
                          {task.bible_verse && <p className="font-serif text-[11px] text-ndfm-gold/70 italic mt-2">📖 {task.bible_verse}</p>}
                          {task.action_points?.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {task.action_points.map((ap, j) => (
                                <p key={j} className="font-sans text-[11px] text-white/40 flex items-start gap-1.5">
                                  <span className="text-ndfm-gold mt-0.5">✓</span> {ap}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                        {prog && prog.status === "activo" && (
                          <button onClick={() => handleCompleteDay(prog, task.day || i + 1, activeReto)} disabled={done}
                            className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center transition-all ${done ? "bg-green-500 text-white" : "bg-white/5 border border-white/15 text-white/30 hover:border-green-500/50 hover:text-green-400"}`}>
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
                {(!activeReto.daily_tasks || activeReto.daily_tasks.length === 0) && (
                  <p className="text-center text-white/30 font-sans text-[13px] py-8">Las tareas diarias se publicarán pronto</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showAdminForm && <RetoAdminForm onClose={() => setShowAdminForm(false)} onSaved={loadRetos} />}

      <Footer />
    </div>
  );
}