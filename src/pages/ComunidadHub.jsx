import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { Home, Heart, Star, Users, Video, MessageCircle, ArrowRight, X, Save, Upload, Plus, Trash2, Calendar, Send, BookOpen, Flame, Trophy } from "lucide-react";
import EventosMiniSection from "../components/comunidad/EventosMiniSection";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import LongPressWrapper from "../components/LongPressWrapper";
import AiImageGenerator from "../components/AiImageGenerator";
import RealTimePrayerWidget from "@/components/oracion/RealTimePrayerWidget";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const DEFAULT_SECTIONS = [
  { icon: "MessageCircle", label: "Chat Comunitario", desc: "Únete a canales en tiempo real para oración, eventos y discipulado.", href: "/chat", image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=700&q=80" },
  { icon: "Home", label: "Casas de Vida", desc: "Grupos pequeños que se reúnen en hogares para crecer en comunidad.", href: "/casas-de-vida", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80" },
  { icon: "Heart", label: "Sistema de Oración", desc: "Únete a la red de intercesión de NDFM y presenta tus peticiones.", href: "/oracion", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { icon: "Star", label: "Testimonios Escritos", desc: "Lee y comparte historias de lo que el Padre está haciendo en nuestra comunidad.", href: "/testimonios", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  { icon: "Video", label: "Testimonios Multimedia", desc: "Muro de testimonios en video con historias reales de transformación.", href: "/testimonios-multimedia", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
  { icon: "Users", label: "Nuevos — Onboarding", desc: "¿Eres nuevo en NDFM? Conoce los pasos para conectarte a la familia.", href: "/onboarding", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
];

const ICON_MAP = { MessageCircle, Home, Heart, Star, Video, Users };

export default function ComunidadHub() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [editIdx, setEditIdx] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: "comunidad-tiles" }, "-created_date", 1).then(res => {
      if (res.length > 0 && res[0].data) {
        try { setSections(JSON.parse(res[0].data)); } catch {}
      }
    }).catch(() => {});
  }, []);

  const saveSections = async (newSections) => {
    setSections(newSections);
    const existing = await base44.entities.PageSetting.filter({ page_id: "comunidad-tiles" }, "-created_date", 1);
    const payload = { page_id: "comunidad-tiles", data: JSON.stringify(newSections) };
    if (existing.length > 0) await base44.entities.PageSetting.update(existing[0].id, payload);
    else await base44.entities.PageSetting.create(payload);
  };

  const handleSaveTile = async () => {
    setSaving(true);
    const newSections = [...sections];
    if (editIdx === -1) {
      newSections.push(form);
    } else {
      newSections[editIdx] = form;
    }
    await saveSections(newSections);
    setEditIdx(null);
    setSaving(false);
  };

  const handleDeleteTile = async (idx) => {
    if (!confirm("¿Eliminar esta sección?")) return;
    const newSections = sections.filter((_, i) => i !== idx);
    await saveSections(newSections);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden min-h-[240px] lg:min-h-[340px]">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Comunidad" />
        <EditableHeader 
          pageId="comunidad-hub"
          icon={Users}
          defaultTag="LA FAMILIA DEL PADRE"
          defaultTitle="Hub de Comunidad"
          defaultSubtitle="Conéctate, ora, testifica y crece junto a la familia de Nación de Fe Michigan."
          defaultImage="https://images.unsplash.com/photo-1511895426328-dc8714191011?w=1600&q=80"
        />
        {isAdmin && (
          <div className="relative z-10 mt-6">
            <button onClick={() => { setForm({ icon: "Star", label: "", desc: "", href: "/", image: "" }); setEditIdx(-1); }}
              className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={16} /> Añadir Sección
            </button>
          </div>
        )}
      </div>

      <div className="px-4 lg:px-20 pt-8 relative z-20">
        <div className="max-w-[1200px] mx-auto">
          <MinistryDailyQuest
            ministryId="comunidad-hub"
            questTitle="Participa en Comunidad"
            questDescription="Envía un mensaje en el chat o comenta en un testimonio"
            xpReward={15}
          />
        </div>
      </div>
      {/* Quick Links: Social Features */}
      <div className="py-6 lg:py-10 px-4 lg:px-20 relative z-20 -mt-4 lg:-mt-8">
        <div className="max-w-[1200px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Send, label: "Invitar a Estudiar", href: "/perfil", color: "from-indigo-500/20 to-purple-500/20", border: "border-indigo-500/20", text: "text-indigo-300" },
            { icon: Flame, label: "Retos Espirituales", href: "/retos", color: "from-orange-500/20 to-rose-500/20", border: "border-orange-500/20", text: "text-orange-300" },
            { icon: Trophy, label: "Leaderboard", href: "/perfil", color: "from-ndfm-gold/20 to-amber-500/20", border: "border-ndfm-gold/20", text: "text-ndfm-gold" },
            { icon: BookOpen, label: "Planes de Lectura", href: "/planes-lectura", color: "from-emerald-500/20 to-teal-500/20", border: "border-emerald-500/20", text: "text-emerald-300" },
          ].map(q => (
            <Link key={q.label} to={q.href} className={`bg-gradient-to-br ${q.color} border ${q.border} rounded-2xl p-4 text-center hover:scale-[1.03] transition-transform`}>
              <q.icon size={20} className={`${q.text} mx-auto mb-2`} />
              <p className={`font-sans text-[11px] font-bold ${q.text}`}>{q.label}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Eventos Section */}
      <div className="py-8 lg:py-12 px-4 lg:px-20 relative z-20 -mt-6 lg:-mt-10">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <Calendar size={16} className="text-ndfm-gold" />
            <span className="font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase">EVENTOS DE LA COMUNIDAD</span>
          </div>
          <EventosMiniSection />
        </div>
      </div>

      {/* Real-Time Prayer Widget */}
      <div className="py-6 px-4 lg:px-20">
        <div className="max-w-[1200px] mx-auto">
          <RealTimePrayerWidget />
        </div>
      </div>

      <div className="py-8 lg:py-12 px-4 lg:px-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sections.map((s, i) => {
            const Icon = ICON_MAP[s.icon] || Star;
            return (
              <motion.div key={`${s.label}-${i}`} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + (i * 0.1) }}>
                <LongPressWrapper
                  onAdminEdit={() => { setForm(s); setEditIdx(i); }}
                  previewTitle={s.label}
                  previewImage={s.image}
                >
                  <Link to={s.href} className="flex flex-col h-full bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2rem] overflow-hidden group hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500 relative">
                    {isAdmin && (
                      <div className="absolute top-3 right-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setForm(s); setEditIdx(i); }} className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg"><Save size={13} /></button>
                        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteTile(i); }} className="w-8 h-8 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg"><Trash2 size={13} /></button>
                      </div>
                    )}
                    <div className="relative h-[160px] lg:h-[220px] overflow-hidden shrink-0">
                      <img src={s.image} alt={s.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-[rgba(15,13,11,0.4)] to-[rgba(15,13,11,0.2)]" />
                      <div className="absolute bottom-5 left-6 w-14 h-14 rounded-2xl bg-ndfm-gold/20 backdrop-blur-md border border-ndfm-gold/30 flex items-center justify-center group-hover:bg-ndfm-gold transition-colors shadow-lg">
                        <Icon size={24} className="text-ndfm-gold group-hover:text-ndfm-dark transition-colors" />
                      </div>
                    </div>
                    <div className="p-5 lg:p-8 flex flex-col flex-1">
                      <h3 className="font-serif font-bold text-white text-[22px] mb-3 group-hover:text-ndfm-gold transition-colors">{s.label}</h3>
                      <p className="font-sans text-white/50 text-[14px] leading-relaxed mb-6 flex-1">{s.desc}</p>
                      <div className="flex items-center gap-2 font-sans text-[13px] font-bold text-ndfm-gold mt-auto group-hover:translate-x-2 transition-transform">
                        Ingresar a sección <ArrowRight size={16} />
                      </div>
                    </div>
                  </Link>
                </LongPressWrapper>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Edit Tile Modal */}
      {editIdx !== null && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setEditIdx(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[500px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{editIdx === -1 ? "Añadir" : "Editar"} Sección</h3>
              <button onClick={() => setEditIdx(null)} className="text-white/40 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <input value={form.label || ""} onChange={e => setForm({ ...form, label: e.target.value })} placeholder="Nombre de la sección *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif font-bold focus:border-ndfm-gold outline-none" />
              <textarea value={form.desc || ""} onChange={e => setForm({ ...form, desc: e.target.value })} placeholder="Descripción" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <input value={form.href || ""} onChange={e => setForm({ ...form, href: e.target.value })} placeholder="Enlace (ej: /chat)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <select value={form.icon || "Star"} onChange={e => setForm({ ...form, icon: e.target.value })} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                {Object.keys(ICON_MAP).map(k => <option key={k} value={k} className="bg-ndfm-dark">{k}</option>)}
              </select>
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-2">Imagen</label>
                {form.image && <img src={form.image} className="h-24 w-full object-cover rounded-xl mb-3 border border-white/10" />}
                <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5">
                  <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white">Subir Imagen</span>
                  <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0]; if (!file) return;
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setForm({ ...form, image: file_url });
                  }} />
                </label>
                <AiImageGenerator onImageGenerated={(url) => setForm({ ...form, image: url })} contextHint="community hub tile image for church" />
              </div>
              <button onClick={handleSaveTile} disabled={saving || !form.label} className="w-full py-3.5 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> Guardar</>}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}