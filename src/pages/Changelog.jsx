import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Sparkles, Bug, Zap, Megaphone, Plus, X, Save } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { enUS, es } from "date-fns/locale";
import { useLanguage } from '@/context/LanguageContext';

const CAT_CONFIG = {
  feature: { label: "Nueva función", labelEn: "New feature", icon: Sparkles, color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  improvement: { label: "Mejora", labelEn: "Improvement", icon: Zap, color: "bg-sky-500/15 text-sky-400 border-sky-500/25" },
  fix: { label: "Corrección", labelEn: "Fix", icon: Bug, color: "bg-amber-500/15 text-amber-400 border-amber-500/25" },
  announcement: { label: "Anuncio", labelEn: "Announcement", icon: Megaphone, color: "bg-purple-500/15 text-purple-400 border-purple-500/25" },
};

export default function Changelog() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAdmin = ["admin", "super_admin", "master_admin"].includes(user?.role);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "feature", date: new Date().toISOString().split("T")[0], version: "" });

  useEffect(() => {
    base44.entities.PlatformUpdate.list("-date", 100).then(setUpdates).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!form.title) return;
    const created = await base44.entities.PlatformUpdate.create(form);
    setUpdates([created, ...updates]);
    setShowForm(false);
    setForm({ title: "", description: "", category: "feature", date: new Date().toISOString().split("T")[0], version: "" });
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-24 lg:pt-28 pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-16 px-4 lg:px-20 max-w-[800px] mx-auto">
        <div className="mb-2"><BackButton /></div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-1">{lang === 'en' ? 'WHAT’S NEW' : 'NOVEDADES'}</p>
            <h1 className="font-serif font-black text-white text-[28px] lg:text-[36px]">{lang === 'en' ? 'What’s New' : 'Novedades'}</h1>
            <p className="font-sans text-white/45 text-[13px] mt-1">{lang === 'en' ? 'Every platform update and improvement.' : 'Todas las actualizaciones y mejoras de la plataforma.'}</p>
          </div>
          {isAdmin && (
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-ndfm-gold-light transition-colors">
              <Plus size={14} /> {lang === 'en' ? 'Add' : 'Agregar'}
            </button>
          )}
        </div>

        {showForm && (
          <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl p-5 mb-8 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-sans font-bold text-white text-[15px]">{lang === 'en' ? 'New Update' : 'Nueva Actualización'}</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título" className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={3} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
            <div className="flex gap-3">
              <NativeSelect value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px]">
                <option value="feature">Nueva función</option>
                <option value="improvement">Mejora</option>
                <option value="fix">Corrección</option>
                <option value="announcement">Anuncio</option>
              </NativeSelect>
              <input value={form.version} onChange={e => setForm({ ...form, version: e.target.value })} placeholder="v2.5" className="w-24 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px]" />
            </div>
            <button onClick={handleSave} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-xl hover:bg-ndfm-gold-light">
              <Save size={14} /> {lang === 'en' ? 'Publish' : 'Publicar'}
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : updates.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl">
            <Sparkles size={48} className="text-white/15 mx-auto mb-4" />
            <p className="font-sans text-white/40 text-[14px]">{lang === 'en' ? 'There are no updates yet.' : 'No hay actualizaciones aún.'}</p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-[19px] top-4 bottom-4 w-px bg-white/8" />
            <div className="space-y-6">
              {updates.map(u => {
                const cat = CAT_CONFIG[u.category] || CAT_CONFIG.feature;
                const Icon = cat.icon;
                return (
                  <div key={u.id} className="relative pl-12">
                    <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-ndfm-surface border border-white/10 flex items-center justify-center z-10">
                      <Icon size={16} className={cat.color.split(" ")[1]} />
                    </div>
                    <div className="bg-ndfm-surface border border-white/8 hover:border-white/15 rounded-2xl p-5 transition-colors">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`font-sans text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${cat.color}`}>{lang === 'en' ? cat.labelEn : cat.label}</span>
                        {u.version && <span className="font-sans text-[10px] font-bold text-white/30 bg-white/5 px-2 py-0.5 rounded">{u.version}</span>}
                        <span className="font-sans text-[10px] text-white/25">{u.date ? formatDistanceToNow(new Date(u.date), { addSuffix: true, locale: lang === 'en' ? enUS : es }) : ""}</span>
                      </div>
                      <h3 className="font-serif font-bold text-white text-[17px] mb-1">{u.title}</h3>
                      {u.description && <p className="font-sans text-white/55 text-[13px] leading-relaxed">{u.description}</p>}
                      {u.image_url && <img src={u.image_url} alt="" className="mt-3 rounded-xl w-full max-h-[300px] object-cover border border-white/5" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}