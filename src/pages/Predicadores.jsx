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
import PreacherTile from "../components/predicadores/PreacherTile";
import { useLanguage } from '@/context/LanguageContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Leaders featured in the hardcoded sections above the grid — excluded from the grid to avoid duplicates.
const FEATURED_KEYS = ["danny soria", "damaris soria", "rafael mojica", "claribel mojica"];

const PREACHER_PAGE_LINKS = {
  "danny soria": "/ap-danny-soria",
  "damaris soria": "/ap-damaris-soria",
  "rafael mojica": "/apostoles",
  "claribel mojica": "/apostoles",
};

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
          <Select value={form.role} onValueChange={v => setForm({ ...form, role: v })}>
            <SelectTrigger aria-label="Rol" className="w-full min-h-12 rounded-xl bg-black/30 border-white/10 text-white font-sans text-[14px]"><SelectValue placeholder="Selecciona rol..." /></SelectTrigger>
            <SelectContent>
              {["Apóstol", "Profeta", "Pastor", "Evangelista", "Maestro", "Predicador Invitado"].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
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
      setPreachers(data.filter(p => !FEATURED_KEYS.some(k => (p.name || "").toLowerCase().includes(k))));
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleEdit = (p) => { setEditPreacher(p); setShowForm(true); };
  const handleNew = () => { setEditPreacher(null); setShowForm(true); };
  const handleSaved = () => { setShowForm(false); setEditPreacher(null); load(); };

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen flex flex-col">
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
      {/* ═══ Founders Section ═══ */}
      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-6 pt-12 pb-6">
        <div className="text-center mb-6">
          <span className="inline-block font-body text-xs font-semibold tracking-[0.2em] text-calm-sage uppercase mb-2">{en ? "APOSTOLIC COVERING" : "COBERTURA APOSTÓLICA"}</span>
          <h2 className="font-display text-calm-ink text-[32px] sm:text-[40px]">{en ? "Our Founders" : "Nuestros Fundadores"}</h2>
          <div className="w-12 h-px bg-calm-sage mx-auto mt-3" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <PreacherTile
            name="Ap. Rafael Mojica"
            role={en ? "Apostle · Founder" : "Apóstol · Fundador"}
            badge={en ? "Founder" : "Fundador"}
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg"
            ctaLabel={en ? "View page" : "Ver página"}
            onOpen={() => { navigate("/apostoles"); window.scrollTo(0, 0); }}
          />
          <PreacherTile
            name="Ap. Claribel Mojica"
            role={en ? "Apostle · Co-Founder" : "Apóstol · Cofundadora"}
            badge={en ? "Founder" : "Fundadora"}
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg"
            ctaLabel={en ? "View page" : "Ver página"}
            onOpen={() => { navigate("/apostoles"); window.scrollTo(0, 0); }}
          />
        </div>

        {/* NDFM Pastors */}
        <div className="text-center mb-8 mt-16">
          <span className="inline-block font-body text-xs font-semibold tracking-[0.2em] text-calm-sage uppercase mb-2">{en ? "NDFM MICHIGAN PASTORS" : "PASTORES NDFM MICHIGAN"}</span>
          <div className="w-12 h-px bg-calm-sage mx-auto mt-3" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <PreacherTile
            name="Ap. Danny Soria"
            role={en ? "Apostle · Lead Pastor" : "Apóstol · Pastor Principal"}
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/9313090ec_Image3.jpg"
            ctaLabel={en ? "View page" : "Ver página"}
            onOpen={() => { navigate("/ap-danny-soria"); window.scrollTo(0, 0); }}
          />
          <PreacherTile
            name="Ap. Damaris Soria"
            role={en ? "Apostle · Co-Pastor" : "Apóstol · Co-Pastora"}
            image="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b9a4ff352_GrokImage2026-09-25at65941PM.png"
            ctaLabel={en ? "View page" : "Ver página"}
            onOpen={() => { navigate("/ap-damaris-soria"); window.scrollTo(0, 0); }}
          />
        </div>
      </div>

      {/* ═══ Divider ═══ */}
      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-6">
        <div className="border-t border-calm-line my-5" />
        <p className="text-center font-body text-xs font-semibold tracking-[0.2em] text-calm-sage uppercase py-4">{en ? "PREACHERS & TEACHERS" : "PREDICADORES & MAESTROS"}</p>
      </div>

      <div className="flex-1 w-full max-w-[1100px] mx-auto px-4 md:px-6 pb-8">
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : preachers.length === 0 ? (
          <div className="text-center py-20">
            <Mic size={48} className="text-calm-sage mx-auto mb-4" />
            <p className="font-body text-calm-muted text-[18px]">{en ? "No preachers have been added yet." : "Aún no hay predicadores registrados."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {preachers.map(p => {
              const lower = (p.name || "").toLowerCase();
              const pageLink = Object.entries(PREACHER_PAGE_LINKS).find(([k]) => lower.includes(k))?.[1] || null;
              return (
                <PreacherTile
                  key={p.id}
                  name={p.name}
                  role={p.role || (en ? "Preacher" : "Predicador")}
                  bio={p.bio}
                  image={p.image}
                  posY={p.avatar_position_y ?? 25}
                  messages={p.messages}
                  ctaLabel={en ? "View page" : "Ver página"}
                  onOpen={pageLink ? () => { navigate(pageLink); window.scrollTo(0, 0); } : undefined}
                  onEdit={isAdmin ? () => handleEdit(p) : undefined}
                />
              );
            })}
          </div>
        )}
      </div>
      {showForm && <PreacherFormModal preacher={editPreacher} onClose={() => { setShowForm(false); setEditPreacher(null); }} onSaved={handleSaved} />}
      <Footer />
    </div>
  );
}