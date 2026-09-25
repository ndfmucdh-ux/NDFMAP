import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import PlanDayView from "../components/PlanDayView";
import { BookOpen, Users, Lock, Globe, Share, Trophy, Search, Star, Clock, ChevronUp, QrCode, Plus, Edit, Trash2, X, Save, Upload, Wand2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import READING_PLANS from "../data/readingPlans";
import AiImageGenerator from "../components/AiImageGenerator";
import CategoryTileEditor from "../components/admin/CategoryTileEditor";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import AwakenWatermark from '@/components/brand/AwakenWatermark';
import { useLanguage } from '@/context/LanguageContext';
import { localizeCategory, localizeLevel } from '@/i18n/translations';

const CAT_COLORS = {
  "Oración": { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/40", img: "https://images.unsplash.com/photo-1473492201326-7c01dd7e5730?w=700&q=80" },
  "Biblia Completa": { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/40", img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=700&q=80" },
  "Libros Bíblicos": { bg: "bg-sky-500/10", text: "text-sky-400", border: "border-sky-500/40", img: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80" },
  "Fe": { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/40", img: "https://images.unsplash.com/photo-1533000759938-aa0ba70beceb?w=700&q=80" },
  "Familia": { bg: "bg-pink-500/10", text: "text-pink-400", border: "border-pink-500/40", img: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
  "Liderazgo": { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/40", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=700&q=80" },
  "Jóvenes": { bg: "bg-cyan-500/10", text: "text-cyan-400", border: "border-cyan-500/40", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  "Sanidad": { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/40", img: "https://images.unsplash.com/photo-1527137342181-19aab11a8ee8?w=700&q=80" },
  "Propósito": { bg: "bg-violet-500/10", text: "text-violet-400", border: "border-violet-500/40", img: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=700&q=80" },
  "Comunidad": { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/40", img: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=700&q=80" },
  "Avivamiento": { bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/40", img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=700&q=80" },
  "Reino": { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/40", img: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=700&q=80" },
  "In House Ministers": { bg: "bg-teal-500/10", text: "text-teal-400", border: "border-teal-500/40", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80" },
};

const CATEGORIES = ["Todos", ...Object.keys(CAT_COLORS)];

export default function PlanesLectura() {
  const { user } = useAuth();
  const { t, lang, formatNumber } = useLanguage();
  const catLabel = (cat) => localizeCategory(cat, lang);
  const isAdmin = isAdminRole(user);
  const [expandedId, setExpandedId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [myProgress, setMyProgress] = useState([]);
  const [qrData, setQrData] = useState(null);
  const [dbPlans, setDbPlans] = useState([]);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminForm, setAdminForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [editingCatTile, setEditingCatTile] = useState(null);
  const [catCustomData, setCatCustomData] = useState({});

  useEffect(() => {
    if (user) {
      base44.entities.PlanLecturaProgreso.filter({ user_email: user.email }, "-created_date", 200).then(setMyProgress).catch(() => {});
    }
    base44.entities.PlanLectura.list("-created_date", 100).then(setDbPlans).catch(() => {});
    base44.entities.PageSetting.filter({ page_id: "planes_cat_images" }, "-created_date", 1).then(res => {
      if (res.length > 0 && res[0].data) { try { setCatCustomData(JSON.parse(res[0].data)); } catch {} }
    }).catch(() => {});
  }, [user]);

  // Merge static + DB plans
  const allPlans = [...READING_PLANS, ...dbPlans.map(p => ({
    id: p.id, title: p.title, category: p.category, duration_days: p.duration_days,
    difficulty: p.difficulty, points_reward: p.points_reward || 100, badge_name: p.badge_name || "",
    featured: p.featured, participants_count: p.participants_count || 0,
    image_url: p.image_url || CAT_COLORS[p.category]?.img || "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
    description: p.description || "", content: p.content || ""
  }))];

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
    toast.success(t('plans.toasts.joined', { title: plan.title }));
  };

  const handleCompleteDay = async (plan, dayNum) => {
    const prog = myProgress.find(p => p.plan_id === plan.id);
    if (!prog || prog.completed_days.includes(dayNum)) return;
    const newCompleted = [...prog.completed_days, dayNum];
    const isComplete = newCompleted.length >= plan.duration_days;
    const updated = await base44.entities.PlanLecturaProgreso.update(prog.id, {
      completed_days: newCompleted, current_day: isComplete ? dayNum : dayNum + 1, completed: isComplete
    });
    setMyProgress(myProgress.map(p => p.id === prog.id ? updated : p));
    if (isComplete) {
      if (user) { const me = await base44.auth.me(); await base44.auth.updateMe({ points: (me.points||0) + plan.points_reward }); }
      toast.success(t('plans.toasts.completed', { title: plan.title, points: plan.points_reward }));
    }
  };

  const handleSaveDbPlan = async () => {
    setSaving(true);
    try {
      if (adminForm.id) {
        await base44.entities.PlanLectura.update(adminForm.id, adminForm);
      } else {
        await base44.entities.PlanLectura.create(adminForm);
      }
      setShowAdmin(false);
      setAdminForm({});
      base44.entities.PlanLectura.list("-created_date", 100).then(setDbPlans);
    } catch(e) { toast.error("Error guardando plan"); }
    setSaving(false);
  };

  const handleDeleteDbPlan = async (id) => {
    if (!confirm("¿Eliminar este plan?")) return;
    await base44.entities.PlanLectura.delete(id);
    base44.entities.PlanLectura.list("-created_date", 100).then(setDbPlans);
  };

  const handleEditPlan = (plan) => {
    const isStatic = typeof plan.id === "string" && plan.id.startsWith("p");
    if (isStatic) {
      // Pre-fill form with static plan data so admin can save it as a new DB plan
      setAdminForm({
        title: plan.title,
        description: plan.description || "",
        category: plan.category,
        duration_days: plan.duration_days,
        difficulty: plan.difficulty,
        points_reward: plan.points_reward || 100,
        badge_name: plan.badge_name || "",
        image_url: plan.image_url || "",
        content: plan.content || "",
        featured: plan.featured || false,
        _replacing_static_id: plan.id
      });
      setShowAdmin(true);
      return;
    }
    const dbPlan = dbPlans.find(p => p.id === plan.id);
    if (dbPlan) {
      setAdminForm(dbPlan);
      setShowAdmin(true);
    }
  };

  const filtered = allPlans.filter(p => {
    const catMatch = activeCategory === "Todos" || p.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const searchMatch = !searchQuery || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return catMatch && searchMatch;
  });

  const featured = allPlans.filter(p => p.featured);

  // URL param deep link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id && allPlans.length > 0) {
      const p = allPlans.find(x => x.id === id);
      if (p) setExpandedId(p.id);
    }
  }, [allPlans.length]);

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <Nav />
      <MobileHeader title="Planes de Lectura" />

      <div className="legacy-page-hero relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="planes-lectura" icon={BookOpen}
          defaultTag="PLANES DE LECTURA" defaultTitle="Planes de Lectura Bíblica"
          defaultSubtitle="Sumérgete en la Palabra con planes estructurados, gamificados y en comunidad."
          defaultImage="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1600&q=80" />
        {isAdmin && (
          <div className="relative z-10 mt-6">
            <button onClick={() => { setAdminForm({ category: "Fe", duration_days: 7, difficulty: "Principiante", points_reward: 70, featured: false }); setShowAdmin(true); }}
              className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={16} /> {t('plans.create')}
            </button>
          </div>
        )}
      </div>

      <div className="px-6 lg:px-20 max-w-[1200px] mx-auto pt-8">
        <MinistryDailyQuest
          ministryId="planes-lectura"
          questTitle="Lectura del Día"
          questTitleEn="Today’s Reading"
          questDescription="Completa tu lectura bíblica del plan de hoy y gana puntos"
          questDescriptionEn="Complete today’s reading-plan passage and earn points"
          xpReward={25}
        />
      </div>

      {/* Featured Plans */}
      {featured.length > 0 && !expandedId && activeCategory === "Todos" && !searchQuery && (
        <div className="bg-calm-bg py-10 px-6 lg:px-20 relative z-10">
          <div className="max-w-[1200px] mx-auto">
            <h2 className="font-body text-xs font-semibold text-calm-sage uppercase tracking-widest mb-6">{t('plans.featured')}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {featured.slice(0, 3).map((plan, i) => {
                const prog = myProgress.find(p => p.plan_id === plan.id);
                const pct = prog ? Math.round((prog.completed_days.length / plan.duration_days) * 100) : 0;
                return (
                  <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
                    role="button" tabIndex={0} aria-label={t('plans.openPlan', { title: plan.title })}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpandedId(expandedId === plan.id ? null : plan.id); } }}
                    onClick={() => setExpandedId(expandedId === plan.id ? null : plan.id)}
                    className="reading-photo-header relative h-[180px] rounded-2xl overflow-hidden cursor-pointer group border border-calm-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
                    <img src={plan.image_url} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                    <div className="absolute inset-0 p-6 flex flex-col justify-end">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`${CAT_COLORS[plan.category]?.bg} ${CAT_COLORS[plan.category]?.text} border ${CAT_COLORS[plan.category]?.border} font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md`}>
                          {catLabel(plan.category)}
                        </span>
                        <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans text-[9px] font-bold px-2 py-1 rounded-full">
                          <Trophy size={10} className="inline mr-1" aria-hidden="true" />{t('plans.points', { count: formatNumber(plan.points_reward) })}
                        </span>
                      </div>
                      <h3 className="font-serif font-black text-white text-[20px] leading-tight mb-1">{plan.title}</h3>
                      <div className="flex items-center gap-3 font-sans text-[11px] text-white/60">
                        <span className="flex items-center gap-1"><Clock size={11} aria-hidden="true" /> {t('plans.days', { count: formatNumber(plan.duration_days) })}</span>
                        <span className="flex items-center gap-1"><Users size={11} aria-hidden="true" /> <span className="sr-only">{t('plans.participants', { count: formatNumber(plan.participants_count) })}</span><span aria-hidden="true">{formatNumber(plan.participants_count)}</span></span>
                      </div>
                      {prog && <div className="mt-2"><div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-1.5 bg-white/20 rounded-full overflow-hidden"><div className="h-full bg-ndfm-gold rounded-full" style={{ width: `${pct}%` }} /></div></div>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div role="group" aria-label={t('reading.categoriesAria')} className="flex flex-wrap gap-2 justify-center">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => { setActiveCategory(cat); setExpandedId(null); }} aria-pressed={activeCategory === cat}
                className={`min-h-11 px-4 py-2 rounded-full font-body text-xs font-semibold transition-colors border ${activeCategory === cat ? 'bg-calm-sage text-calm-paper border-calm-sage' : 'bg-calm-paper text-calm-muted border-calm-line hover:border-calm-sage'}`}>
                {catLabel(cat)}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-auto min-w-[260px]">
            <Search size={14} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-calm-muted" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={t('plans.searchPlaceholder')} aria-label={t('plans.searchLabel')}
              className="w-full min-h-11 bg-calm-paper border border-calm-line text-calm-ink placeholder:text-calm-muted rounded-full pl-9 pr-4 py-2 font-body text-sm focus:outline-none focus:border-calm-sage" />
          </div>
        </div>

        {/* Category Tiles when "Todos" and no expanded */}
        {activeCategory === "Todos" && !expandedId && !searchQuery && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-10">
            {Object.entries(CAT_COLORS).map(([cat, style]) => {
              const count = allPlans.filter(p => p.category === cat).length;
              if (count === 0) return null;
              return (
                <div key={cat} className="reading-photo-header relative h-[120px] md:h-[140px] rounded-2xl overflow-hidden group border border-white/8 hover:border-ndfm-gold/30 transition-all">
                 <img src={catCustomData[cat] || style.img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                 <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/50 to-transparent" />
                 <button type="button" onClick={() => setActiveCategory(cat)} aria-label={t('devotionals.openCategory', { category: catLabel(cat) })} className="absolute inset-0 z-10 text-left p-4 flex flex-col justify-end focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
                   <h3 className="font-serif font-bold text-white text-[15px] leading-tight">{catLabel(cat)}</h3>
                   <p className="font-sans text-[10px] text-white/50">{count === 1 ? t('plans.planCount', { count }) : t('plans.plansCount', { count: formatNumber(count) })}</p>
                 </button>
                 {isAdmin && (
                   <button className="absolute top-2 right-2 z-20 w-7 h-7 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                     onClick={e => { e.stopPropagation(); setEditingCatTile(cat); }}>
                     <Edit size={11} />
                   </button>
                 )}
                </div>
              );
            })}
          </div>
        )}

        {/* Plan Cards */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 max-w-[1200px] mx-auto">
          {filtered.length === 0 && <p role="status" className="text-center font-body text-calm-muted text-base py-12">{t('plans.empty')}</p>}
          {filtered.map(plan => {
            const prog = myProgress.find(p => p.plan_id === plan.id);
            const pct = prog ? Math.round((prog.completed_days.length / plan.duration_days) * 100) : 0;
            const isOpen = expandedId === plan.id;
            const style = CAT_COLORS[plan.category] || CAT_COLORS.Fe;
            const isDbPlan = !String(plan.id).startsWith("p");

            return (
              <div key={plan.id} className={`relative rounded-2xl overflow-hidden bg-calm-paper transition-colors ${isOpen ? 'md:col-span-2 lg:col-span-3 border-2 border-calm-sage' : 'border border-calm-line hover:border-calm-sage'}`}>
                <AwakenWatermark />
                <div id={`plan-${plan.id}`} role="button" tabIndex={0} aria-expanded={isOpen} aria-label={t('plans.openPlan', { title: plan.title })} className="reading-photo-header relative h-[180px] overflow-hidden cursor-pointer group focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpandedId(isOpen ? null : plan.id); } }} onClick={() => {
                const newId = isOpen ? null : plan.id;
                setExpandedId(newId);
                if (newId) setTimeout(() => document.getElementById(`plan-${plan.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
              }}>
                  <img src={plan.image_url} alt="" className={`w-full h-full object-cover transition-transform duration-700 ${isOpen ? "scale-105" : "group-hover:scale-105"}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/60 to-transparent" />
                  <div className="absolute top-4 left-4 z-10">
                    <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[10px] font-bold uppercase tracking-[2px] px-4 py-1.5 rounded-full backdrop-blur-md`}>
                      {catLabel(plan.category)}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4 z-10 flex gap-2">
                    <span className="bg-black/50 backdrop-blur-md text-white/70 font-sans text-[10px] font-bold px-3 py-1.5 rounded-full border border-white/10">
                      <Clock size={10} className="inline mr-1" aria-hidden="true" /> {t('plans.days', { count: formatNumber(plan.duration_days) })}
                    </span>
                    <span className="bg-ndfm-gold/20 backdrop-blur-md text-ndfm-gold font-sans text-[10px] font-bold px-3 py-1.5 rounded-full border border-ndfm-gold/30">
                      <Star size={10} className="inline mr-1" aria-hidden="true" /> {localizeLevel(plan.difficulty, lang)}
                    </span>
                  </div>
                  {isAdmin && (
                    <div className="absolute top-14 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); handleEditPlan(plan); }} className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg"><Edit size={13} /></button>
                      {isDbPlan && <button onClick={(e) => { e.stopPropagation(); handleDeleteDbPlan(plan.id); }} className="w-8 h-8 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg"><Trash2 size={13} /></button>}
                    </div>
                  )}
                  </div>
                  <div className="flex flex-col gap-2 p-5">
                    <h3 className="font-heading text-xl font-bold leading-snug text-calm-ink line-clamp-2">{plan.title}</h3>
                    <p className="font-body text-sm text-calm-muted line-clamp-2">{plan.description}</p>
                    {prog && <div className="mt-2"><div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 bg-calm-sand rounded-full overflow-hidden"><div className="h-full bg-calm-sage rounded-full" style={{ width: `${pct}%` }} /></div><span className="font-body text-xs text-calm-sage font-semibold mt-2 block">{t('plans.progress', { pct: formatNumber(pct), day: prog.current_day })}</span></div>}
                    <span className="mt-auto inline-flex min-h-11 items-center gap-1.5 border-t border-calm-line pt-2 font-body text-sm font-semibold text-calm-sage">{isOpen ? t('common.close') : lang === 'en' ? 'Open plan' : 'Abrir plan'} <ChevronUp size={15} className={isOpen ? '' : 'rotate-180'} /></span>
                  </div>

                {isOpen && (
                  <div className="sanctuary-night bg-calm-bg text-calm-ink px-5 md:px-8 py-6 md:py-8">
                    {/* Action Bar */}
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
                      <div className="flex items-center gap-3">
                        <span className="bg-ndfm-gold/10 text-ndfm-gold font-sans font-bold text-[11px] px-4 py-2 rounded-full flex items-center gap-1.5">
                          <Trophy size={14} aria-hidden="true" /> {t('plans.points', { count: formatNumber(plan.points_reward) })}
                        </span>
                        <span className="bg-white/5 text-white/60 font-sans text-[11px] px-3 py-2 rounded-full flex items-center gap-1.5">
                          <Users size={12} aria-hidden="true" /> {t('plans.participants', { count: formatNumber(plan.participants_count) })}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setQrData({ url: `${window.location.origin}/planes-lectura?id=${plan.id}`, title: plan.title })} aria-label={t('plans.qrAria')} className="min-h-11 min-w-11 flex items-center justify-center bg-white/5 text-white/60 hover:text-ndfm-gold border border-white/10 rounded-full"><QrCode size={16} /></button>
                        <button onClick={() => {
                          if (navigator.share) navigator.share({ title: plan.title, url: `${window.location.origin}/planes-lectura?id=${plan.id}` }).catch(() => {});
                          else { navigator.clipboard.writeText(`${window.location.origin}/planes-lectura?id=${plan.id}`); toast.success(t('plans.toasts.linkCopied')); }
                        }} aria-label={t('plans.shareAria')} className="min-h-11 min-w-11 flex items-center justify-center bg-white/5 text-white/60 hover:text-ndfm-gold border border-white/10 rounded-full"><Share size={16} /></button>
                      </div>
                    </div>

                    {/* Join or Interactive Day View */}
                    {!prog ? (
                      <div className="flex flex-col sm:flex-row gap-3 mb-6">
                        <button onClick={() => handleJoinPlan(plan, false)} className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                          <Globe size={16} aria-hidden="true" /> {t('plans.start')}
                        </button>
                        <button onClick={() => handleJoinPlan(plan, true)} className="flex-1 flex items-center justify-center gap-2 bg-white/5 text-white/70 font-sans font-bold text-[13px] py-3.5 rounded-full border border-white/15 hover:border-ndfm-gold/40 transition-all">
                          <Lock size={16} aria-hidden="true" /> {t('plans.private')}
                        </button>
                      </div>
                    ) : (
                      <PlanDayView plan={plan} progress={prog} onCompleteDay={handleCompleteDay} />
                    )}

                    {plan.badge_name && (
                      <div className="bg-white/5 rounded-xl p-4 mt-6 flex items-center gap-4 border border-white/5">
                        <div className="w-12 h-12 rounded-full bg-ndfm-gold/20 flex items-center justify-center text-[24px]">🏆</div>
                        <div>
                          <p className="font-sans text-[10px] text-white/60 uppercase tracking-wider">{t('plans.badge')}</p>
                          <p className="font-serif font-bold text-[16px] text-ndfm-gold">{plan.badge_name}</p>
                        </div>
                      </div>
                    )}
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
            <p className="font-sans text-[12px] text-white/50 mb-4">{t('common.scanToShare')}</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px]" />
            </div>
            <button onClick={() => setQrData(null)} className="w-full min-h-11 bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">{t('common.close')}</button>
          </div>
        </div>
      )}

      {/* Admin Form */}
      {showAdmin && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowAdmin(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[600px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{adminForm.id ? "Editar" : "Crear"} Plan</h3>
              <button onClick={() => setShowAdmin(false)} className="text-white/40 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <input value={adminForm.title || ""} onChange={e => setAdminForm({...adminForm, title: e.target.value})} placeholder="Título *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif font-bold focus:border-ndfm-gold outline-none" />
              <textarea value={adminForm.description || ""} onChange={e => setAdminForm({...adminForm, description: e.target.value})} placeholder="Descripción" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <select value={adminForm.category || "Fe"} onChange={e => setAdminForm({...adminForm, category: e.target.value})} className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  {CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
                </select>
                <select value={adminForm.difficulty || "Principiante"} onChange={e => setAdminForm({...adminForm, difficulty: e.target.value})} className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  <option value="Principiante" className="bg-ndfm-dark">Principiante</option>
                  <option value="Intermedio" className="bg-ndfm-dark">Intermedio</option>
                  <option value="Avanzado" className="bg-ndfm-dark">Avanzado</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={adminForm.duration_days || ""} onChange={e => setAdminForm({...adminForm, duration_days: parseInt(e.target.value) || 0})} placeholder="Duración (días)" className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
                <input type="number" value={adminForm.points_reward || ""} onChange={e => setAdminForm({...adminForm, points_reward: parseInt(e.target.value) || 0})} placeholder="Puntos" className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>
              <input value={adminForm.badge_name || ""} onChange={e => setAdminForm({...adminForm, badge_name: e.target.value})} placeholder="Nombre del Badge" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-2">Imagen</label>
                {adminForm.image_url && <img src={adminForm.image_url} className="h-24 w-full object-cover rounded-xl mb-3 border border-white/10" />}
                <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5">
                  <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white">Subir Imagen</span>
                  <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0]; if (!file) return;
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setAdminForm({...adminForm, image_url: file_url});
                  }} />
                </label>
                <AiImageGenerator onImageGenerated={(url) => setAdminForm({...adminForm, image_url: url})} contextHint="reading plan cover for church" />
              </div>
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-2">Contenido (Markdown)</label>
                <textarea value={adminForm.content || ""} onChange={e => setAdminForm({...adminForm, content: e.target.value})} rows={8} placeholder="### Día 1 — Título&#10;Contenido del día..." className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-mono text-[12px] focus:border-ndfm-gold outline-none resize-y" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={adminForm.featured || false} onChange={e => setAdminForm({...adminForm, featured: e.target.checked})} className="rounded" />
                <span className="font-sans text-[13px] text-white/70">Destacado</span>
              </label>
              <button onClick={async () => {
                if (!adminForm.title) return;
                setSaving(true);
                try {
                  const res = await base44.integrations.Core.InvokeLLM({
                    prompt: `Genera contenido completo en Markdown para un plan de lectura bíblica titulado "${adminForm.title}" de ${adminForm.duration_days || 7} días, categoría "${adminForm.category || 'Fe'}". 
Usa el formato:
### Día N — Título
**Lectura:** Referencia bíblica
Reflexión breve (2-3 oraciones).
**Acción:** paso práctico.
Al final incluye ### ✅ Puntos de Acción con 4-5 items.
Escribe todo en español.`,
                    response_json_schema: {
                      type: "object",
                      properties: {
                        content: { type: "string" },
                        description: { type: "string" }
                      }
                    }
                  });
                  if (res.content) setAdminForm({...adminForm, content: res.content, description: res.description || adminForm.description});
                } catch(e) { toast.error("Error generando con IA"); }
                setSaving(false);
              }} disabled={saving || !adminForm.title} className="w-full py-3 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-300 font-sans font-bold text-[13px] hover:bg-purple-500/30 disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
                {saving ? <div className="w-4 h-4 border-2 border-purple-300 border-t-transparent rounded-full animate-spin" /> : <><Wand2 size={15} /> Generar Contenido con IA</>}
              </button>
              {adminForm.id && (
                <button onClick={handleSaveDbPlan} disabled={saving || !adminForm.title} className="w-full py-3.5 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2">
                  {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> Guardar Cambios</>}
                </button>
              )}
              <button onClick={async () => {
                setSaving(true);
                try {
                  const { id, _replacing_static_id, ...rest } = adminForm;
                  await base44.entities.PlanLectura.create(rest);
                  setShowAdmin(false); setAdminForm({});
                  base44.entities.PlanLectura.list("-created_date", 100).then(setDbPlans);
                } catch(e) { toast.error("Error creando plan"); }
                setSaving(false);
              }} disabled={saving || !adminForm.title} className="w-full py-3.5 mt-2 rounded-xl bg-white/10 text-white border border-white/15 font-sans font-bold text-[14px] hover:bg-white/15 disabled:opacity-40 flex items-center justify-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Plus size={16} /> Crear como Nuevo Plan</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingCatTile && (
        <CategoryTileEditor
          category={editingCatTile}
          currentData={{ image_url: catCustomData[editingCatTile] }}
          onSave={async (cat, form) => {
            const newData = { ...catCustomData, [cat]: form.image_url };
            setCatCustomData(newData);
            const existing = await base44.entities.PageSetting.filter({ page_id: "planes_cat_images" }, "-created_date", 1);
            const payload = { page_id: "planes_cat_images", data: JSON.stringify(newData) };
            if (existing.length > 0) await base44.entities.PageSetting.update(existing[0].id, payload);
            else await base44.entities.PageSetting.create(payload);
          }}
          onClose={() => setEditingCatTile(null)}
        />
      )}

      <Footer />
    </div>
  );
}