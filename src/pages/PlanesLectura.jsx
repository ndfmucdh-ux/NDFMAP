import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { BookOpen, Users, Lock, Globe, Share, Trophy, Search, Star, Clock, ChevronUp, QrCode } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import READING_PLANS from "../data/readingPlans";

const CAT_COLORS = {
  "Oración": { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/40" },
  "Biblia Completa": { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/40" },
  "Libros Bíblicos": { bg: "bg-sky-500/10", text: "text-sky-400", border: "border-sky-500/40" },
  "Fe": { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/40" },
  "Familia": { bg: "bg-pink-500/10", text: "text-pink-400", border: "border-pink-500/40" },
  "Liderazgo": { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/40" },
  "Jóvenes": { bg: "bg-cyan-500/10", text: "text-cyan-400", border: "border-cyan-500/40" },
  "Sanidad": { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/40" },
  "Propósito": { bg: "bg-violet-500/10", text: "text-violet-400", border: "border-violet-500/40" },
  "Comunidad": { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/40" },
};

const CATEGORIES = ["Todos", ...Object.keys(CAT_COLORS)];

export default function PlanesLectura() {
  const { user } = useAuth();
  const [expandedId, setExpandedId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [myProgress, setMyProgress] = useState([]);
  const [qrData, setQrData] = useState(null);

  useEffect(() => {
    if (user) {
      base44.entities.PlanLecturaProgreso.filter({ user_email: user.email }).then(setMyProgress).catch(() => {});
    }
  }, [user]);

  const handleJoinPlan = async (plan, isPrivate = false) => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    const existing = myProgress.find(p => p.plan_id === plan.id);
    if (existing) return;
    const prog = await base44.entities.PlanLecturaProgreso.create({
      user_email: user.email, plan_id: plan.id, plan_title: plan.title,
      current_day: 1, completed_days: [], started_date: new Date().toISOString(),
      is_private: isPrivate, friends: []
    });
    setMyProgress([...myProgress, prog]);
    alert(`¡Te uniste al plan "${plan.title}"! +${plan.points_reward} puntos al completar.`);
  };

  const handleCompleteDay = async (plan, dayNum) => {
    const prog = myProgress.find(p => p.plan_id === plan.id);
    if (!prog || prog.completed_days.includes(dayNum)) return;
    const newCompleted = [...prog.completed_days, dayNum];
    const isComplete = newCompleted.length >= plan.duration_days;
    const updated = await base44.entities.PlanLecturaProgreso.update(prog.id, {
      completed_days: newCompleted, current_day: dayNum + 1, completed: isComplete
    });
    setMyProgress(myProgress.map(p => p.id === prog.id ? updated : p));
    if (isComplete) {
      if (user) { const me = await base44.auth.me(); await base44.auth.updateMe({ points: (me.points||0) + plan.points_reward }); }
      alert(`🎉 ¡Completaste "${plan.title}"! +${plan.points_reward} Puntos de Fe. Badge: ${plan.badge_name}`);
    }
  };

  const filtered = READING_PLANS.filter(p => {
    const catMatch = activeCategory === "Todos" || p.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const searchMatch = !searchQuery || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return catMatch && searchMatch;
  });

  const featured = READING_PLANS.filter(p => p.featured);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Planes de Lectura" />

      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="planes-lectura" icon={BookOpen}
          defaultTag="PLANES DE LECTURA" defaultTitle="Planes de Lectura Bíblica"
          defaultSubtitle="Sumérgete en la Palabra con planes estructurados, gamificados y en comunidad."
          defaultImage="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1600&q=80" />
      </div>

      {/* Featured Plans */}
      <div className="bg-gradient-to-b from-ndfm-deeper to-ndfm-dark py-10 px-6 lg:px-20 -mt-6 relative z-10">
        <div className="max-w-[1200px] mx-auto">
          <h2 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-6">✦ PLANES DESTACADOS</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {featured.slice(0, 3).map((plan, i) => {
              const prog = myProgress.find(p => p.plan_id === plan.id);
              const pct = prog ? Math.round((prog.completed_days.length / plan.duration_days) * 100) : 0;
              return (
                <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
                  onClick={() => setExpandedId(expandedId === plan.id ? null : plan.id)}
                  className="relative h-[280px] rounded-[2rem] overflow-hidden cursor-pointer group shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
                  <img src={plan.image_url} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  <div className="absolute inset-0 p-8 flex flex-col justify-end">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`${CAT_COLORS[plan.category]?.bg} ${CAT_COLORS[plan.category]?.text} border ${CAT_COLORS[plan.category]?.border} font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md`}>
                        {plan.category}
                      </span>
                      <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans text-[9px] font-bold px-2 py-1 rounded-full">
                        <Trophy size={10} className="inline mr-1" />{plan.points_reward} pts
                      </span>
                    </div>
                    <h3 className="font-serif font-black text-white text-[22px] leading-tight mb-1">{plan.title}</h3>
                    <div className="flex items-center gap-3 font-sans text-[11px] text-white/60">
                      <span className="flex items-center gap-1"><Clock size={11} /> {plan.duration_days} días</span>
                      <span className="flex items-center gap-1"><Users size={11} /> {plan.participants_count}</span>
                    </div>
                    {prog && (
                      <div className="mt-3">
                        <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                          <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-sans text-[9px] text-ndfm-gold font-bold mt-1 block">{pct}% completado</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="py-6 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full font-sans text-[11px] font-bold transition-all border ${activeCategory === cat ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold' : 'bg-white/5 text-white/60 border-white/10 hover:border-ndfm-gold/50'}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-auto min-w-[260px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar plan..."
              className="w-full bg-white/5 border border-white/10 text-white rounded-full pl-9 pr-4 py-2 font-sans text-[12px] focus:outline-none focus:border-ndfm-gold" />
          </div>
        </div>

        {/* Plan Cards */}
        <div className="space-y-5 max-w-[880px] mx-auto">
          {filtered.map(plan => {
            const prog = myProgress.find(p => p.plan_id === plan.id);
            const pct = prog ? Math.round((prog.completed_days.length / plan.duration_days) * 100) : 0;
            const isOpen = expandedId === plan.id;
            const style = CAT_COLORS[plan.category] || CAT_COLORS.Fe;

            return (
              <div key={plan.id} className={`rounded-[1.5rem] overflow-hidden transition-all duration-500 ${isOpen ? `${style.border} border-2 shadow-[0_16px_48px_rgba(0,0,0,0.3)]` : "border border-white/8 hover:border-white/15"}`}>
                {/* Tile Face */}
                <div className="relative h-[200px] md:h-[220px] overflow-hidden cursor-pointer group" onClick={() => setExpandedId(isOpen ? null : plan.id)}>
                  <img src={plan.image_url} alt={plan.title} className={`w-full h-full object-cover transition-transform duration-700 ${isOpen ? "scale-105" : "group-hover:scale-105"}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/60 to-transparent" />
                  <div className="absolute top-4 left-4 z-10">
                    <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[10px] font-bold uppercase tracking-[2px] px-4 py-1.5 rounded-full backdrop-blur-md`}>
                      {plan.category}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4 z-10 flex gap-2">
                    <span className="bg-black/50 backdrop-blur-md text-white/70 font-sans text-[10px] font-bold px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1">
                      <Clock size={10} /> {plan.duration_days} días
                    </span>
                    <span className="bg-ndfm-gold/20 backdrop-blur-md text-ndfm-gold font-sans text-[10px] font-bold px-3 py-1.5 rounded-full border border-ndfm-gold/30 flex items-center gap-1">
                      <Star size={10} /> {plan.difficulty}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-10">
                    <h3 className="font-serif font-black text-white text-[22px] md:text-[26px] leading-tight mb-2">{plan.title}</h3>
                    <p className="font-sans text-[12px] text-white/50 line-clamp-1">{plan.description}</p>
                    {prog && (
                      <div className="mt-3 max-w-[300px]">
                        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                          <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-sans text-[10px] text-ndfm-gold font-bold mt-1 block">{pct}% — Día {prog.current_day} de {plan.duration_days}</span>
                      </div>
                    )}
                    {isOpen && (
                      <div className="absolute bottom-6 right-8">
                        <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 flex items-center justify-center"><ChevronUp size={20} className="text-ndfm-gold" /></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Expanded Content */}
                {isOpen && (
                  <div className="bg-[#1C1916] px-6 md:px-10 py-8 md:py-10">
                    {/* Action Bar */}
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
                      <div className="flex items-center gap-3">
                        <span className="bg-ndfm-gold/10 text-ndfm-gold font-sans font-bold text-[11px] px-4 py-2 rounded-full flex items-center gap-1.5">
                          <Trophy size={14} /> {plan.points_reward} Puntos de Fe
                        </span>
                        <span className="bg-white/5 text-white/60 font-sans text-[11px] px-3 py-2 rounded-full flex items-center gap-1.5">
                          <Users size={12} /> {plan.participants_count} participantes
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setQrData({ url: `${window.location.origin}/planes-lectura?id=${plan.id}`, title: plan.title })} className="p-2 bg-white/5 text-white/50 hover:text-ndfm-gold border border-white/10 rounded-full">
                          <QrCode size={16} />
                        </button>
                        <button onClick={() => {
                          if (navigator.share) navigator.share({ title: plan.title, url: `${window.location.origin}/planes-lectura?id=${plan.id}` }).catch(() => {});
                          else { navigator.clipboard.writeText(`${window.location.origin}/planes-lectura?id=${plan.id}`); alert("Enlace copiado"); }
                        }} className="p-2 bg-white/5 text-white/50 hover:text-ndfm-gold border border-white/10 rounded-full">
                          <Share size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Join Buttons */}
                    {!prog ? (
                      <div className="flex flex-col sm:flex-row gap-3 mb-8">
                        <button onClick={() => handleJoinPlan(plan, false)} className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                          <Globe size={16} /> Comenzar Plan (Público)
                        </button>
                        <button onClick={() => handleJoinPlan(plan, true)} className="flex-1 flex items-center justify-center gap-2 bg-white/5 text-white/70 font-sans font-bold text-[13px] py-3.5 rounded-full border border-white/15 hover:border-ndfm-gold/40 transition-all">
                          <Lock size={16} /> Leer en Privado
                        </button>
                      </div>
                    ) : (
                      <div className="bg-ndfm-gold/8 border border-ndfm-gold/20 rounded-2xl p-5 mb-8">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-sans font-bold text-[13px] text-ndfm-gold">Tu Progreso</span>
                          <span className="font-sans font-bold text-[13px] text-white">{pct}%</span>
                        </div>
                        <div className="h-3 bg-white/10 rounded-full overflow-hidden mb-3">
                          <div className="h-full bg-gradient-to-r from-ndfm-gold to-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.from({ length: plan.duration_days }, (_, i) => i + 1).map(day => {
                            const done = prog.completed_days.includes(day);
                            const isCurrent = day === prog.current_day;
                            return (
                              <button key={day} onClick={() => !done && handleCompleteDay(plan, day)}
                                className={`w-8 h-8 rounded-lg font-sans text-[10px] font-bold transition-all ${done ? 'bg-ndfm-gold text-ndfm-dark' : isCurrent ? 'bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/50 animate-pulse' : 'bg-white/5 text-white/30 hover:bg-white/10'}`}>
                                {done ? "✓" : day}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Badge Preview */}
                    {plan.badge_name && (
                      <div className="bg-white/5 rounded-xl p-4 mb-8 flex items-center gap-4 border border-white/5">
                        <div className="w-12 h-12 rounded-full bg-ndfm-gold/20 flex items-center justify-center text-[24px]">🏆</div>
                        <div>
                          <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider">Badge al Completar</p>
                          <p className="font-serif font-bold text-[16px] text-ndfm-gold">{plan.badge_name}</p>
                        </div>
                      </div>
                    )}

                    {/* Plan Content — Markdown like ClaseCard */}
                    <ReactMarkdown components={{
                      blockquote: ({ children }) => <div className="bg-ndfm-gold/8 border-l-4 border-ndfm-gold rounded-r-2xl p-6 mb-8">{children}</div>,
                      h3: ({ children }) => <h3 className="font-serif font-black text-ndfm-gold text-[18px] md:text-[20px] mt-10 mb-4 flex items-center gap-3 pb-3 border-b border-ndfm-gold/15">{String(children)}</h3>,
                      p: ({ children }) => <p className="font-serif text-white/80 text-[15px] leading-[1.9] mb-6">{children}</p>,
                      strong: ({ children }) => <strong className="text-ndfm-gold font-bold">{children}</strong>,
                      em: ({ children }) => <em className="text-white/60 italic">{children}</em>,
                      ul: ({ children }) => <ul className="space-y-3 mb-8 list-none">{children}</ul>,
                      ol: ({ children }) => <ol className="space-y-3 mb-8 list-none">{children}</ol>,
                      li: ({ children }) => (
                        <li className="flex items-start gap-3 bg-white/3 hover:bg-white/5 border border-white/5 rounded-xl px-5 py-3.5 transition-colors">
                          <span className="w-6 h-6 rounded-full bg-ndfm-gold/15 text-ndfm-gold flex items-center justify-center shrink-0 mt-0.5 font-sans font-bold text-[11px]">✓</span>
                          <span className="font-sans text-white/75 text-[14px] leading-relaxed">{children}</span>
                        </li>
                      ),
                      hr: () => <div className="my-8 border-t border-white/8" />,
                    }}>
                      {plan.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* QR Modal */}
      {qrData && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px]" />
            </div>
            <button onClick={() => setQrData(null)} className="w-full bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">Cerrar</button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}