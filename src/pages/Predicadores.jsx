import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { motion } from "framer-motion";
import { Plus, Mic, X, Save, Upload, Trash2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import BackButton from "../components/BackButton";
import AiImageGenerator from "../components/AiImageGenerator";
import UcdhWatermark from "../components/UcdhWatermark";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { useLanguage } from '@/context/LanguageContext';

const PREACHER_PAGE_LINKS = {
  "danny soria": "/ap-danny-soria",
  "damaris soria": "/ap-damaris-soria",
  "rafael mojica": "/apostoles",
  "claribel mojica": "/apostoles",
};

function PreacherCard({ p, index, onEdit, isAdmin }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const en = lang === 'en';
  const posY = p.avatar_position_y ?? 20;
  const lower = (p.name || "").toLowerCase();
  const pageLink = Object.entries(PREACHER_PAGE_LINKS).find(([k]) => lower.includes(k))?.[1] || null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="group relative rounded-[1.5rem] overflow-hidden border border-white/8 hover:border-ndfm-gold/40 transition-all duration-500 bg-ndfm-surface shadow-lg hover:shadow-[0_12px_40px_rgba(209,171,92,0.15)]"
    >
      <div className="relative h-[380px] md:h-[400px] overflow-hidden">
        {p.image ? (
          <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" style={{ objectPosition: `center ${posY}%` }} />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-ndfm-charcoal to-ndfm-dark flex items-center justify-center">
            <span className="font-serif font-black text-[64px] text-ndfm-gold/30">{p.name?.charAt(0) || "?"}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0806] via-transparent to-transparent opacity-80" />
        {isAdmin && onEdit && (
          <button onClick={(e) => { e.stopPropagation(); onEdit(p); }} className="absolute top-3 right-3 z-20 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
          </button>
        )}
        {/* Watermark */}
        <UcdhWatermark className="absolute bottom-2 right-2 w-10 h-10 z-10" />
      </div>
      <div className="relative z-10 -mt-14 px-5 pb-6">
        <div className="bg-ndfm-surface/90 backdrop-blur-xl border border-white/10 rounded-2xl p-5 group-hover:border-ndfm-gold/20 transition-colors">
          <h3 className="font-serif font-bold text-white text-[18px] leading-tight mb-1 group-hover:text-ndfm-gold transition-colors">{p.name}</h3>
          <p className="font-sans text-ndfm-gold text-[12px] font-bold tracking-wide uppercase mb-3">{p.role || (en ? "Preacher" : "Predicador")}</p>
          {p.bio && <p className="font-sans text-white/50 text-[13px] leading-relaxed line-clamp-3">{p.bio}</p>}
          {p.messages > 0 && (
            <div className="flex items-center gap-1.5 mt-3 text-white/30 font-sans text-[11px]">
              <Mic size={12} className="text-ndfm-gold" /> {p.messages} {en ? "messages" : "mensajes"}
            </div>
          )}
          {pageLink && (
            <button
              onClick={(e) => { e.stopPropagation(); navigate(pageLink); window.scrollTo(0, 0); }}
              className="mt-3 flex items-center gap-1.5 text-ndfm-gold font-sans text-[11px] font-bold hover:gap-2.5 transition-all"
            >
              {en ? "View Full Page" : "Ver Página Completa"} <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function PreacherFormModal({ preacher, onClose, onSaved }) {
  const isEdit = !!preacher?.id;
  const [form, setForm] = useState({
    name: preacher?.name || "",
    role: preacher?.role || "",
    bio: preacher?.bio || "",
    image: preacher?.image || "",
    avatar_position_y: preacher?.avatar_position_y ?? 30,
    messages: preacher?.messages || 0,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSave = async () => {
    if (!form.name) return;
    setSaving(true);
    if (isEdit) {
      await base44.entities.Predicador.update(preacher.id, form);
    } else {
      await base44.entities.Predicador.create(form);
    }
    setSaving(false);
    onSaved();
  };

  const handleDelete = async () => {
    if (!confirm("¿Eliminar este predicador?")) return;
    await base44.entities.Predicador.delete(preacher.id);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[520px] max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 bg-ndfm-surface z-10 rounded-t-3xl">
          <h3 className="font-serif font-bold text-white text-[18px]">{isEdit ? "Editar Predicador" : "Agregar Predicador"}</h3>
          <div className="flex items-center gap-2">
            {isEdit && <button onClick={handleDelete} className="p-2 text-red-400/60 hover:text-red-400 rounded-full hover:bg-red-500/10"><Trash2 size={16} /></button>}
            <button onClick={onClose} className="p-2 text-white/40 hover:text-white rounded-full hover:bg-white/10"><X size={18} /></button>
          </div>
        </div>
        <div className="p-5 space-y-4">
          {/* Photo */}
          <div className="text-center">
            {form.image && <img src={form.image} alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-ndfm-gold/30 shadow-lg" />}
            <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
              {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <><Upload size={15} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white/70">Subir Foto</span></>}
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0]; if (!file) return;
                setUploading(true);
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setForm({ ...form, image: file_url });
                setUploading(false);
              }} />
            </label>
            <AiImageGenerator onImageGenerated={(url) => setForm({ ...form, image: url })} contextHint="professional portrait photo of church preacher" />
          </div>
          {/* Photo Position */}
          {form.image && (
            <div>
              <label className="block font-sans text-[10px] text-white/50 uppercase tracking-wider mb-2">Posición de la Foto — {form.avatar_position_y}%</label>
              <div className="relative w-full h-[120px] rounded-xl overflow-hidden border border-white/10 mb-2">
                <img src={form.image} alt="" className="w-full h-full object-cover" style={{ objectPosition: `center ${form.avatar_position_y}%` }} />
              </div>
              <input type="range" min={0} max={100} step={5} value={form.avatar_position_y} onChange={e => setForm({ ...form, avatar_position_y: Number(e.target.value) })} className="w-full accent-[#D1AB5C] h-2 rounded-full appearance-none bg-white/10 cursor-pointer" />
            </div>
          )}
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre Completo *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none" />
          <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full px-4 py-3 bg-ndfm-surface border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none">
            <option value="" className="bg-ndfm-dark">Selecciona rol...</option>
            {["Apóstol", "Profeta", "Pastor", "Evangelista", "Maestro", "Predicador Invitado"].map(r => <option key={r} value={r} className="bg-ndfm-dark">{r}</option>)}
          </select>
          <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Biografía breve..." rows={3} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none resize-none" />
          <input type="number" value={form.messages} onChange={e => setForm({ ...form, messages: Number(e.target.value) })} placeholder="Cantidad de mensajes" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
        </div>
        <div className="p-5 border-t border-white/10">
          <button onClick={handleSave} disabled={saving || !form.name} className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> {isEdit ? "Guardar Cambios" : "Agregar Predicador"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}

function FounderCard({ name, role, roleEn, image, delay = 0, onNavigate }) {
  const { lang } = useLanguage();
  const en = lang === 'en';
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="group relative rounded-[1.5rem] overflow-hidden border border-ndfm-gold/25 hover:border-ndfm-gold/50 transition-all duration-500 bg-ndfm-surface shadow-lg hover:shadow-[0_16px_50px_rgba(209,171,92,0.25)] cursor-pointer"
      onClick={onNavigate}
    >
      <div className="relative h-[380px] md:h-[400px] overflow-hidden">
        <img src={image} alt={name} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0806] via-transparent to-transparent opacity-80" />
        <UcdhWatermark className="absolute bottom-2 right-2 w-10 h-10 z-10" />
      </div>
      <div className="relative z-10 -mt-14 px-5 pb-6">
        <div className="bg-ndfm-surface/90 backdrop-blur-xl border border-ndfm-gold/15 rounded-2xl p-5 group-hover:border-ndfm-gold/30 transition-colors">
          <span className="inline-block font-sans text-[8px] font-black tracking-[3px] text-ndfm-gold uppercase bg-ndfm-gold/10 px-3 py-1 rounded-full mb-2">{en ? "FOUNDER" : "FUNDADOR"}</span>
          <h3 className="font-serif font-bold text-white text-[18px] leading-tight mb-1 group-hover:text-ndfm-gold transition-colors">{name}</h3>
          <p className="font-sans text-ndfm-gold text-[12px] font-bold tracking-wide uppercase mb-3">{en ? roleEn || role : role}</p>
          <div className="flex items-center gap-2 text-ndfm-gold font-sans text-[11px] font-bold group-hover:gap-3 transition-all">
            {en ? "View Full Page" : "Ver Página Completa"} <ArrowRight size={13} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Predicadores() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const en = lang === 'en';
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const [preachers, setPreachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editPreacher, setEditPreacher] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    base44.entities.Predicador.list("-created_date", 200).then(data => {
      setPreachers(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleEdit = (p) => { setEditPreacher(p); setShowForm(true); };
  const handleNew = () => { setEditPreacher(null); setShowForm(true); };
  const handleSaved = () => { setShowForm(false); setEditPreacher(null); load(); };

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <MobileHeader title={en ? "Preachers" : "Predicadores"} />
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden shrink-0">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="predicadores" icon={Mic} defaultTag={en ? "LEADERSHIP" : "LIDERAZGO"} defaultTitle={en ? "Preachers" : "Predicadores"} defaultSubtitle={en ? "Meet the leaders who share the Word at NDFM." : "Conoce a los líderes que comparten la Palabra en NDFM."} defaultImage="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80" />
        {isAdmin && (
          <div className="relative z-10 mt-6">
            <button onClick={handleNew} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={16} /> {en ? "Add Preacher" : "Agregar Predicador"}
            </button>
          </div>
        )}
      </div>
      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-6 pt-8">
        <MinistryDailyQuest
          ministryId="predicadores"
          questTitle="Palabra del Día"
          questTitleEn="Word of the Day"
          questDescription="Escucha un mensaje de uno de nuestros predicadores"
          questDescriptionEn="Listen to a message from one of our preachers"
          xpReward={25}
        />
      </div>
      {/* ═══ Founders Section ═══ */}
      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-6 pt-8 pb-4">
        <div className="text-center mb-6">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-2">{en ? "APOSTOLIC COVERING" : "COBERTURA APOSTÓLICA"}</span>
          <h2 className="font-serif font-bold text-white text-[22px]">{en ? "Our Founders" : "Nuestros Fundadores"}</h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mt-2 rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <FounderCard
            name="Ap. Rafael Mojica"
            role="Apóstol · Fundador"
            roleEn="Apostle · Founder"
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg"
            delay={0.05}
            onNavigate={() => { navigate("/apostoles"); window.scrollTo(0, 0); }}
          />
          <FounderCard
            name="Ap. Claribel Mojica"
            role="Apóstol · Cofundadora"
            roleEn="Apostle · Co-Founder"
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg"
            delay={0.15}
            onNavigate={() => { navigate("/apostoles"); window.scrollTo(0, 0); }}
          />
        </div>

        {/* NDFM Pastors */}
        <div className="text-center mb-6 mt-6">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-2">{en ? "NDFM MICHIGAN PASTORS" : "PASTORES NDFM MICHIGAN"}</span>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mt-1 rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <FounderCard
            name="Ap. Danny Soria"
            role="Apóstol · Pastor Principal"
            roleEn="Apostle · Lead Pastor"
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/e0c915473_IMG_1359.JPG"
            delay={0.05}
            onNavigate={() => { navigate("/ap-danny-soria"); window.scrollTo(0, 0); }}
          />
          <FounderCard
            name="Ap. Damaris Soria"
            role="Apóstol · Co-Pastora"
            roleEn="Apostle · Co-Pastor"
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8c9e47d61_IMG_5126.jpg"
            delay={0.15}
            onNavigate={() => { navigate("/ap-damaris-soria"); window.scrollTo(0, 0); }}
          />
        </div>
      </div>

      {/* ═══ Divider ═══ */}
      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-6">
        <div className="border-t border-white/8 my-2" />
        <p className="text-center font-sans text-[10px] font-bold tracking-[3px] text-white/25 uppercase py-4">{en ? "PREACHERS & TEACHERS" : "PREDICADORES & MAESTROS"}</p>
      </div>

      <div className="flex-1 w-full max-w-[1100px] mx-auto px-4 md:px-6 pb-8">
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : preachers.length === 0 ? (
          <div className="text-center py-20">
            <Mic size={48} className="text-white/15 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">{en ? "No preachers have been added yet." : "Aún no hay predicadores registrados."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {preachers.map((p, i) => (
              <PreacherCard key={p.id} p={p} index={i} onEdit={handleEdit} isAdmin={isAdmin} />
            ))}
          </div>
        )}
      </div>
      {showForm && <PreacherFormModal preacher={editPreacher} onClose={() => { setShowForm(false); setEditPreacher(null); }} onSaved={handleSaved} />}
      <Footer />
    </div>
  );
}