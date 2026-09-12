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
import SpaceFrame from '@/components/remodel/SpaceFrame';
import CalmCommunityCard from '@/components/comunidad/CalmCommunityCard';
import { visibleNavigation } from '@/components/navigation/navigationVisibility';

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
    <SpaceFrame title="La vida se comparte." eyebrow="Conectar" description="Encuentra compañía, comparte tu historia y participa en la vida de nuestra casa.">
      <div className="embedded-space">
      {isAdmin && <div className="max-w-6xl mx-auto px-5"><button onClick={() => { setForm({ icon: 'Star', label: '', desc: '', href: '/', image: '' }); setEditIdx(-1); }} className="min-h-11 rounded-full bg-calm-sage text-calm-paper px-5">Añadir sección</button></div>}
      <details className="max-w-6xl mx-auto px-5 py-4"><summary className="font-display text-2xl min-h-11 cursor-pointer">Encuentros y actividad de la comunidad</summary>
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

      </details>
      <div className="max-w-6xl mx-auto px-5 lg:px-10 py-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleNavigation(sections.map((s, sourceIndex) => ({ ...s, sourceIndex }))).map(s => <CalmCommunityCard key={s.href} section={s} onEdit={isAdmin ? () => { setForm(s); setEditIdx(s.sourceIndex); } : undefined} onDelete={isAdmin ? () => handleDeleteTile(s.sourceIndex) : undefined} />)}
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
    </SpaceFrame>
  );
}