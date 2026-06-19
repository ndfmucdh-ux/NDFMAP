import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Users, Calendar, MapPin, Search, Edit, Trash2, Plus, X, Heart, MessageSquare, Clock, ArrowRight, Link as LinkIcon, Camera } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { toast } from "sonner";

export default function MinisterioMentores() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [mentores, setMentores] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    full_name: "", email: "", bio: "", specialties: "", 
    availability: "", contact_link: "", avatar_url: "" 
  });
  const [saving, setSaving] = useState(false);

  const [showCitaModal, setShowCitaModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [citaForm, setCitaForm] = useState({ date: "", time: "", notes: "" });
  const [agendando, setAgendando] = useState(false);

  const loadData = async () => {
    try {
      const [data, calRes] = await Promise.all([
        base44.entities.MentorPerfil.list("-created_date", 50),
        base44.functions.invoke("getPublicCalendlySlots", {}).catch(() => ({ data: { availableSlots: [] } }))
      ]);
      setMentores(data);
      setSlots(calRes?.data?.availableSlots || []);
    } catch(e) {
      toast.error("No se pudieron cargar los mentores.");
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if (!formData.full_name || !formData.email) return;
    setSaving(true);
    try {
      if (formData.id) {
        await base44.entities.MentorPerfil.update(formData.id, formData);
      } else {
        await base44.entities.MentorPerfil.create({
          ...formData,
          user_email: formData.email // Sync email
        });
      }
      setShowForm(false);
      setFormData({ full_name: "", email: "", bio: "", specialties: "", availability: "", contact_link: "", avatar_url: "" });
      loadData();
    } catch(e) {
      toast.error("No se pudo guardar el mentor.");
    }
    setSaving(false);
  };

  const handleEdit = (m) => {
    setFormData({
      id: m.id,
      full_name: m.full_name || "",
      email: m.user_email || m.email || "",
      bio: m.bio || "",
      specialties: m.specialties || "",
      availability: m.availability || "",
      contact_link: m.contact_link || "",
      avatar_url: m.avatar_url || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este perfil de mentor?")) return;
    try {
      await base44.entities.MentorPerfil.delete(id);
      loadData();
      toast.success("Mentor eliminado.");
    } catch (error) {
      toast.error("No se pudo eliminar el mentor.");
    }
  };

  const handleAgendar = async () => {
    if (!user) return toast.error("Inicia sesión para agendar una cita.");
    if (!citaForm.date || !citaForm.time) return toast.error("Selecciona fecha y hora.");
    
    setAgendando(true);
    try {
      // Creamos la cita
      await base44.entities.SolicitudMentoria.create({
        mentor_id: selectedMentor.id,
        mentor_name: selectedMentor.full_name,
        user_email: user.email,
        user_name: user.full_name || "Usuario",
        date: citaForm.date,
        time: citaForm.time,
        notes: citaForm.notes,
        status: "pendiente"
      });
      
      // Notificamos al mentor
      try {
        await base44.integrations.Core.SendEmail({
          to: selectedMentor.user_email || selectedMentor.email,
          subject: `Nueva solicitud de mentoría de ${user.full_name}`,
          body: `Hola ${selectedMentor.full_name},\n\nTienes una nueva solicitud de cita de mentoría.\nUsuario: ${user.full_name} (${user.email})\nFecha: ${citaForm.date} a las ${citaForm.time}\nNotas: ${citaForm.notes}\n\nPor favor, contacta al usuario para confirmar.`
        });
      } catch(e) {}

      toast.success("Cita solicitada con éxito. El mentor se pondrá en contacto contigo.");
      setShowCitaModal(false);
      setCitaForm({ date: "", time: "", notes: "" });
    } catch(e) {
      toast.error("Error al agendar la cita.");
    }
    setAgendando(false);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen font-serif text-white">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[800px] mx-auto">
          <BackButton />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">
              <Heart size={14} /> MINISTERIO DE ACOMPAÑAMIENTO
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,64px)", lineHeight: 1 }}>Mentores NDFM</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">
              No tienes que caminar solo. Nuestros mentores están capacitados y listos para guiarte, escucharte y orar contigo en tu proceso espiritual y personal.
            </p>
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="mt-8 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all mx-auto">
                <Plus size={14} /> Añadir Mentor
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="mentores-ndfm"
          questTitle="Conexión de Mentor"
          questDescription="Conoce a un mentor o agenda una sesión de acompañamiento"
          xpReward={25}
        />
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : mentores.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl max-w-[800px] mx-auto">
            <Users size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">El directorio de mentores se está actualizando.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mentores.map((m, i) => (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={m.id} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl overflow-hidden group hover:border-ndfm-gold/50 transition-all duration-300 shadow-xl flex flex-col">
                {isAdmin && (
                  <div className="absolute top-4 right-4 z-20 flex gap-2">
                    <button onClick={() => handleEdit(m)} className="p-2 bg-white/90 rounded-full text-black hover:bg-white shadow"><Edit size={14}/></button>
                    <button onClick={() => handleDelete(m.id)} className="p-2 bg-red-500/90 rounded-full text-white hover:bg-red-500 shadow"><Trash2 size={14}/></button>
                  </div>
                )}
                
                {/* Hero Image like StaffCard / Predicadores */}
                <div className="h-[200px] relative overflow-hidden bg-gradient-to-br from-ndfm-gold/10 to-ndfm-surface">
                  {m.avatar_url ? (
                    <img src={m.avatar_url} alt={m.full_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" style={{ objectPosition: `center ${m.avatar_position_y || 30}%` }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Users className="w-16 h-16 text-ndfm-gold/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 bg-ndfm-gold/90 text-ndfm-dark font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
                    Mentor
                  </span>
                </div>
                
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-serif font-black text-white text-[22px] mb-1">{m.full_name}</h3>
                  <p className="font-sans text-[11px] text-ndfm-gold font-bold uppercase tracking-wider mb-3">{m.specialties || 'Mentor Espiritual'}</p>
                  <p className="font-serif text-white/50 text-[13px] leading-relaxed mb-4 line-clamp-3 italic">
                    "{m.bio || 'Dispuesto a escucharte y acompañarte en fe.'}"
                  </p>
                  
                  {m.availability && (
                    <div className="flex items-center gap-2 font-sans text-[11px] text-white/40 mb-4">
                      <Clock size={12} className="text-ndfm-gold" /> {m.availability}
                    </div>
                  )}
                  
                  <div className="mt-auto">
                    {m.contact_link ? (
                      <a href={m.contact_link} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3.5 rounded-full hover:bg-ndfm-gold-light transition-all shadow-gold">
                        Agendar Cita Externa <LinkIcon size={14} />
                      </a>
                    ) : (
                      <button onClick={() => { setSelectedMentor(m); setShowCitaModal(true); }} className="w-full flex items-center justify-center gap-2 bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 font-sans font-bold text-[13px] py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                        Solicitar Mentoría <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {showCitaModal && selectedMentor && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowCitaModal(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Agendar con {selectedMentor.full_name}</h3>
              <button onClick={() => setShowCitaModal(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <p className="font-sans text-[13px] text-white/60 mb-2">Selecciona un espacio disponible para tu sesión. Los horarios son limitados.</p>
              
              {slots.length === 0 ? (
                <p className="font-sans text-[12px] text-ndfm-gold bg-ndfm-gold/10 p-3 rounded-xl border border-ndfm-gold/20">No hay horarios disponibles actualmente. Por favor, intenta más tarde.</p>
              ) : (
                <div className="max-h-[250px] overflow-y-auto custom-scrollbar pr-2 space-y-4">
                  {slots.map((type, i) => (
                    <div key={i}>
                      <h4 className="font-serif font-bold text-white text-[14px] mb-2">{type.event_type}</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {type.slots.length > 0 ? type.slots.map((s, j) => {
                           const d = new Date(s.start_time);
                           const dateStr = d.toLocaleDateString();
                           const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                           const isSelected = citaForm.date === dateStr && citaForm.time === timeStr;
                           return (
                             <button key={j} onClick={() => setCitaForm({ ...citaForm, date: dateStr, time: timeStr })} className={`py-2 px-3 rounded-lg text-[12px] font-sans font-bold transition-colors border ${isSelected ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold' : 'bg-black/30 border-white/10 text-white/70 hover:border-ndfm-gold/50 hover:text-white'}`}>
                               {d.toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                             </button>
                           );
                        }) : <p className="col-span-2 text-[11px] text-white/30">Sin espacios para este tipo.</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-1">¿Sobre qué te gustaría hablar? (Opcional)</label>
                <textarea value={citaForm.notes} onChange={e => setCitaForm({ ...citaForm, notes: e.target.value })} placeholder="Breve descripción del motivo..." rows={3} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-serif text-[14px] outline-none focus:border-ndfm-gold transition-colors resize-none" />
              </div>
              
              <button onClick={handleAgendar} disabled={agendando || !citaForm.date || !citaForm.time} className="w-full py-4 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all flex items-center justify-center gap-2">
                {agendando ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Enviar Solicitud"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showForm && isAdmin && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[600px] w-full shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{formData.id ? "Editar Mentor" : "Añadir Mentor"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} placeholder="Nombre Completo *" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-serif text-[15px] outline-none focus:border-ndfm-gold" />
              <input value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} type="email" placeholder="Correo Electrónico (para notificaciones) *" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
              <input value={formData.specialties} onChange={e => setFormData({ ...formData, specialties: e.target.value })} placeholder="Especialidades (Ej: Matrimonios, Finanzas, Jóvenes)" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
              <input value={formData.availability} onChange={e => setFormData({ ...formData, availability: e.target.value })} placeholder="Disponibilidad (Ej: Lunes a Jueves 5pm-8pm)" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
              
              <textarea value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} placeholder="Biografía o presentación corta..." rows={3} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-serif text-[14px] outline-none focus:border-ndfm-gold resize-none" />
              
              <div className="border-t border-white/10 pt-4 mt-2">
                <label className="block font-sans text-[11px] text-white/50 mb-2">Enlace de agendamiento externo (Calendly) - Opcional</label>
                <input value={formData.contact_link} onChange={e => setFormData({ ...formData, contact_link: e.target.value })} placeholder="https://calendly.com/tu-link" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
              </div>

              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-2 mt-2">Foto de Perfil</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  setSaving(true);
                  try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({...formData, avatar_url: file_url});
                  } catch(err) { toast.error("Error subiendo imagen"); }
                  setSaving(false);
                }} className="w-full text-[12px] text-white/70 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-[11px] file:font-sans file:font-bold file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer bg-black/40 border border-white/10 rounded-xl" />
                {formData.avatar_url && <img src={formData.avatar_url} alt="Previa" className="mt-3 w-16 h-16 rounded-full object-cover border border-white/10" />}
                <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, avatar_url: url})} contextHint="professional portrait photo of a church mentor" />
              </div>
              
              <button onClick={handleSave} disabled={saving || !formData.full_name || !formData.email} className="w-full py-4 mt-6 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] hover:bg-ndfm-gold-light disabled:opacity-40 transition-all shadow-gold flex justify-center items-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Guardar Mentor"}
              </button>
            </div>
          </div>
        </div>
      )}
      
      <Footer />
    </div>
  );
}