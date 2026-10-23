import Nav from "../components/Nav";
import NativeSelect from "@/components/ui/NativeSelect";
import PrivateImage from "@/components/shared/PrivateImage";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import TalentCard from "../components/talent/TalentCard";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import { Search, Zap, X, Send, Upload, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AiImageGenerator from "../components/AiImageGenerator";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const TALENT_CATEGORIES = ["Todos","Musical","Media","A/V","Artes Creativas","Enseñanza","Tecnología","Logística","Intercesión","Niños","Jóvenes","Cocina","Otro"];
const TALENT_OPTIONS = {
  Musical: ["Guitarra","Piano/Teclado","Batería","Bajo","Voz","Violín","Dirección Coral","Composición"],
  Media: ["Fotografía","Videografía","Diseño Gráfico","Redes Sociales","Edición de Video"],
  "A/V": ["Sonido en vivo","Iluminación","Proyección","Streaming","Cámaras"],
  "Artes Creativas": ["Pintura","Danza","Teatro","Escritura","Decoración"],
  Enseñanza: ["Maestro Bíblico","Discipulado","Mentoría","Predicación","Consejería"],
  Tecnología: ["Desarrollo Web","Apps","IT/Redes","Base de Datos","Ciberseguridad"],
  Logística: ["Organización de Eventos","Transporte","Mantenimiento","Seguridad","Recepción"],
  Intercesión: ["Oración","Ayuno","Guerra Espiritual","Profecía","Adoración"],
  Niños: ["SuperKids","Escuela Dominical","Guardería","Actividades Infantiles"],
  Jóvenes: ["Líder de Jóvenes","Actividades","Mentoring","Deportes"],
  Cocina: ["Repostería","Cocina General","Eventos","Banquetes"],
  Otro: ["Administración","Finanzas","Legal","Medicina","Traducción"],
};

export default function DirectorioTalentos() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [talentos, setTalentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [contactModal, setContactModal] = useState(null);
  const [contactMsg, setContactMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ user_name: "", user_email: "", talent_category: "Musical", talents: [], bio: "", availability: "", avatar_url: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.TalentoUsuario.list("-created_date", 200).then(setTalentos).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = talentos.filter(t => {
    const q = search.toLowerCase();
    const searchMatch = !search || (t.user_name || "").toLowerCase().includes(q) || (t.talents || []).some(s => s.toLowerCase().includes(q));
    const catMatch = filtro === "Todos" || t.talent_category === filtro || (t.talents || []).some(s => s.toLowerCase().includes(filtro.toLowerCase()));
    return searchMatch && catMatch;
  });

  const handleContact = async () => {
    if (!contactMsg.trim() || !contactModal) return;
    setSending(true);
    await base44.integrations.Core.SendEmail({
      to: contactModal.user_email,
      subject: `Solicitud de Equipo — ${user?.full_name || "Un miembro"} quiere conectar contigo`,
      body: `Hola ${contactModal.user_name},\n\n${user?.full_name || "Un miembro de NDFM"} te ha enviado un mensaje:\n\n"${contactMsg}"\n\nResponde a: ${user?.email || "N/A"}\n\n— Nación de Fe Michigan`
    });
    toast.success("¡Mensaje enviado!");
    setContactModal(null); setContactMsg("");
    setSending(false);
  };

  const handleSaveTalent = async () => {
    setSaving(true);
    if (formData.id) {
      await base44.entities.TalentoUsuario.update(formData.id, formData);
    } else {
      await base44.entities.TalentoUsuario.create(formData);
    }
    setShowForm(false);
    setFormData({ user_name: "", user_email: "", talent_category: "Musical", talents: [], bio: "", availability: "", avatar_url: "" });
    base44.entities.TalentoUsuario.list("-created_date", 200).then(setTalentos);
    setSaving(false);
  };

  const handleEdit = (t) => {
    setFormData({ id: t.id, user_name: t.user_name, user_email: t.user_email, talent_category: t.talent_category || "Otro", talents: t.talents || [], bio: t.bio || "", availability: t.availability || "", avatar_url: t.avatar_url || "", avatar_position_y: t.avatar_position_y || 30 });
    setShowForm(true);
  };

  const availableTalents = TALENT_OPTIONS[formData.talent_category] || TALENT_OPTIONS.Otro;

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Directorio de Talentos" />
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="directorio-talentos" icon={Zap} defaultTag="SERVICIO Y COMUNIDAD" defaultTitle="Directorio de Talentos" defaultSubtitle="Descubre los dones de nuestra comunidad y únete a un equipo de servicio." defaultImage="https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1600&q=80" />
        {(isAdmin || user) && (
          <div className="relative z-10 mt-6">
            <button onClick={() => { setFormData({ user_name: user?.full_name || "", user_email: user?.email || "", talent_category: "Musical", talents: [], bio: "", availability: "", avatar_url: user?.avatar_url || "" }); setShowForm(true); }} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold"><Plus size={16} /> Registrar Talento</button>
          </div>
        )}
      </div>

      <div className="pt-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="directorio-talentos"
          questTitle="Descubre Talentos"
          questDescription="Explora el directorio y conecta con alguien de tu área de interés"
          xpReward={15}
        />
      </div>
      <div className="py-8 lg:py-14 px-4 lg:px-20 max-w-[1200px] mx-auto pb-24 lg:pb-16">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre o talento..." className="w-full bg-white/5 border border-white/10 rounded-full pl-11 pr-4 py-3 font-sans text-[13px] text-white focus:outline-none focus:border-ndfm-gold" />
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {TALENT_CATEGORIES.slice(0, 8).map(m => (
              <button key={m} onClick={() => setFiltro(m)} className={`px-4 py-2 rounded-full font-sans text-[11px] font-bold border transition-all ${filtro === m ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/60 border-white/10 hover:border-ndfm-gold/50"}`}>{m}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Zap size={48} className="text-white/15 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">No se encontraron voluntarios.</p>
            <p className="font-sans text-[13px] text-white/30 mt-2">¿Quieres registrarte? Haz clic en "Registrar Talento" arriba.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <TalentCard t={t} onContact={user ? setContactModal : null} isAdmin={isAdmin} onEdit={isAdmin || t.user_email === user?.email ? handleEdit : null} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Modal */}
      <AnimatePresence>
        {contactModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4" onClick={() => setContactModal(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[440px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-serif font-bold text-white text-[18px]">Contactar a {contactModal.user_name}</h3>
                <button onClick={() => setContactModal(null)} className="text-white/40"><X size={18} /></button>
              </div>
              <textarea value={contactMsg} onChange={e => setContactMsg(e.target.value)} rows={4} placeholder="Ej: Hola, me gustaría unirme al equipo de música..." className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none mb-4" />
              <button onClick={handleContact} disabled={sending || !contactMsg.trim()} className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] disabled:opacity-40 flex items-center justify-center gap-2">
                {sending ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Send size={15} /> Enviar</>}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[520px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif font-bold text-white text-[18px]">{formData.id ? "Editar" : "Registrar"} Talento</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <input value={formData.user_name} onChange={e => setFormData({...formData, user_name: e.target.value})} placeholder="Nombre completo *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={formData.user_email} onChange={e => setFormData({...formData, user_email: e.target.value})} placeholder="Email *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} placeholder="Breve biografía" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <input value={formData.availability} onChange={e => setFormData({...formData, availability: e.target.value})} placeholder="Disponibilidad (ej: Domingos)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />

              {/* Category dropdown */}
              <div>
                <label className="block font-sans text-[10px] text-white/40 uppercase mb-1">Categoría de Talento</label>
                <NativeSelect value={formData.talent_category} onChange={e => setFormData({...formData, talent_category: e.target.value, talents: []})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  {TALENT_CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c} value={c}>{c}</option>)}
                </NativeSelect>
              </div>

              {/* Talent chips */}
              <div>
                <label className="block font-sans text-[10px] text-white/40 uppercase mb-2">Selecciona tus talentos</label>
                <div className="flex flex-wrap gap-2">
                  {availableTalents.map(t => {
                    const sel = formData.talents.includes(t);
                    return (
                      <button key={t} onClick={() => setFormData({...formData, talents: sel ? formData.talents.filter(x => x !== t) : [...formData.talents, t]})}
                        className={`px-3 py-1.5 rounded-full font-sans text-[11px] font-bold border transition-all ${sel ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/50 border-white/10"}`}>{t}</button>
                    );
                  })}
                </div>
              </div>

              {/* Photo */}
              <div>
                <label className="block font-sans text-[10px] text-white/40 uppercase mb-2">Foto</label>
                {formData.avatar_url && <PrivateImage src={formData.avatar_url} alt="" className="w-16 h-16 rounded-full object-cover mb-2 border border-white/10" />}
                <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5">
                  <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white">Subir Foto</span>
                  <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0]; if (!file) return;
                    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
                    setFormData({...formData, avatar_url: file_uri});
                  }} />
                </label>
                <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, avatar_url: url})} contextHint="professional portrait" />
              </div>

              <button onClick={handleSaveTalent} disabled={saving || !formData.user_name || !formData.user_email} className="w-full py-3.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] rounded-xl shadow-gold disabled:opacity-40">{saving ? "Guardando..." : "Guardar"}</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}