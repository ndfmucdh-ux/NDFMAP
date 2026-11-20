import Nav from "../components/Nav";
import NativeSelect from "@/components/ui/NativeSelect";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle, Send, ArrowRight, HeartHandshake, Map, Star, Compass } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const STEPS = [
  { num: "01", title: "Visita NDFM", desc: "Ven un domingo y conoce la familia. Sin compromisos, solo ven y experimenta la presencia del Padre.", icon: Map, action: "Ver Horarios", link: "/calendario" },
  { num: "02", title: "Clase Primeros Pasos", desc: "Una sesión íntima para conocer la visión, los valores y el corazón detrás de nuestra casa.", icon: Compass, action: "Agendar Clase", link: "/primeros-pasos?area=clase" },
  { num: "03", title: "Únete a una Casa de Vida", desc: "Conéctate a un grupo pequeño para crecer en fe y construir relaciones verdaderas.", icon: HeartHandshake, action: "Buscar Grupos", link: "/casas-de-vida" },
  { num: "04", title: "Descubre tu Llamado", desc: "Identifica tus dones y comienza a servir en el área que el Padre ha preparado para ti.", icon: Star, action: "Áreas de Servicio", link: "/voluntarios" },
];

const DEPARTMENTS = [
  "Adoración y Música",
  "Nación Kids (0–10 años)",
  "Generación de Fe (11–13 años)",
  "Next Gen (14–21 años)",
  "Next Level (21–29 años)",
  "K-Mens",
  "K-Womens",
  "Ujieres y Bienvenida",
  "Transmisión y Media",
  "Casas de Vida (Liderazgo)",
  "Aún no estoy seguro(a)"
];

export default function Onboarding() {
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", mensaje: "", department: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    const email = form.email.trim().toLowerCase();
    if (!form.nombre.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setFormError("Ingresa tu nombre y un correo electrónico válido.");
      return;
    }
    if (sessionStorage.getItem(`ndfm-contact:${email}`)) { setSent(true); return; }
    setSubmitting(true); setFormError("");
    try {
      await base44.entities.ContactMessage.create({ name: form.nombre.trim(), email, phone: form.telefono.trim(), type: "contact", message: [form.department, form.mensaje.trim()].filter(Boolean).join(" — ") || "Solicita información sobre Nación de Fe Michigan.", status: "pending" });
      sessionStorage.setItem(`ndfm-contact:${email}`, "sent");
      setSent(true);
    } catch {
      setFormError("No pudimos enviar tus datos. Inténtalo nuevamente.");
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen overflow-hidden">
      <Nav />
      
      <MobileHeader title="Nuevos en NDFM" />
      {/* Hero Section */}
      <div className="legacy-page-hero relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="onboarding"
          defaultTag="NUEVOS EN NDFM"
          defaultTitle="Bienvenido a Casa"
          defaultSubtitle="Estamos felices de que estés aquí. No fuiste diseñado para caminar solo; hay un propósito y un lugar para ti en esta familia."
          defaultImage="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1800&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1300px] mx-auto relative z-10">
        <MinistryDailyQuest
          ministryId="onboarding"
          questTitle="Da tu Primer Paso"
          questDescription="Explora una sección de la app o llena el formulario de conexión"
          xpReward={25}
        />
      </div>
      <div className="pb-24 px-6 lg:px-20 max-w-[1300px] mx-auto relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Steps Timeline */}
          <div className="lg:col-span-7">
            <h2 className="font-serif font-bold text-white text-[32px] mb-12 flex items-center gap-4">
              <Compass className="text-ndfm-gold" size={32} /> Tus Próximos Pasos
            </h2>
            <div className="space-y-10 relative">
              <div className="absolute left-[2rem] top-8 bottom-8 w-1 bg-gradient-to-b from-ndfm-gold via-ndfm-gold/20 to-transparent hidden md:block rounded-full" />
              {STEPS.map((s, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: i * 0.15, type: "spring", stiffness: 100 }}
                  key={s.num} 
                  className="relative flex flex-col md:flex-row gap-6 md:gap-8 group"
                >
                  <div className="flex-shrink-0 w-16 h-16 rounded-full bg-ndfm-dark border-2 border-ndfm-gold flex items-center justify-center font-serif font-black text-ndfm-gold text-[20px] group-hover:bg-ndfm-gold group-hover:text-ndfm-dark transition-all duration-500 relative z-10 shadow-[0_0_20px_rgba(209,171,92,0.2)] group-hover:shadow-[0_0_30px_rgba(209,171,92,0.5)]">
                    {s.num}
                  </div>
                  <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-[2rem] p-8 flex-1 group-hover:border-[rgba(209,171,92,0.5)] group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-all duration-500 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-ndfm-gold/5 transition-colors duration-500">
                      <s.icon size={120} />
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-serif font-bold text-white text-[24px] mb-3 group-hover:text-ndfm-gold transition-colors">{s.title}</h3>
                      <p className="font-serif text-white/60 text-[16px] leading-relaxed mb-6">{s.desc}</p>
                      <button onClick={() => { navigate(s.link); window.scrollTo(0,0); }} className="flex items-center gap-2 font-sans font-bold text-[12px] uppercase tracking-wider text-ndfm-gold hover:text-white transition-colors bg-ndfm-gold/10 hover:bg-ndfm-gold/20 px-5 py-2.5 rounded-full w-fit">
                        {s.action} <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Connect Form */}
          <div className="lg:col-span-5 sticky top-28">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-[2.5rem] p-8 md:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.5)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-ndfm-gold-deep via-ndfm-gold to-ndfm-gold-light" />
              
              {sent ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-16">
                  <div className="w-24 h-24 rounded-full bg-[#D9B972]/10 flex items-center justify-center mx-auto mb-8 border border-[#D9B972]/30 shadow-[0_0_40px_rgba(217,185,114,0.2)]">
                    <CheckCircle size={40} className="text-[#D9B972]" />
                  </div>
                  <h3 className="font-serif font-black text-white text-[32px] mb-4">¡Paso dado!</h3>
                  <p className="font-serif text-white/60 text-[16px] leading-relaxed max-w-[300px] mx-auto">
                    Gracias por conectar con nosotros, <strong className="text-white">{form.nombre}</strong>. Nuestro equipo de integración te contactará muy pronto.
                  </p>
                </motion.div>
              ) : (
                <>
                  <div className="mb-8">
                    <h2 className="font-serif font-black text-white text-[28px] mb-2">Conéctate Hoy</h2>
                    <p className="font-sans text-ndfm-gold font-bold text-[13px] tracking-wider uppercase">Llena este formulario rápido</p>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Nombre y Apellido *" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/50 transition-all placeholder:text-white/30" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email *" type="email" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/50 transition-all placeholder:text-white/30" />
                      <input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} placeholder="Teléfono" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/50 transition-all placeholder:text-white/30" />
                    </div>
                    
                    <div className="pt-2">
                      <label className="block font-sans text-[12px] font-bold text-white/60 mb-3 ml-1">¿En qué área te gustaría servir? (Opcional)</label>
                      <NativeSelect value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full px-5 py-4 font-sans text-[14px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold transition-all appearance-none cursor-pointer">
                        <option value="" disabled>Selecciona un ministerio...</option>
                        {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-ndfm-dark text-white">{d}</option>)}
                      </NativeSelect>
                    </div>

                    <div className="pt-2">
                      <textarea value={form.mensaje} onChange={e => setForm({...form, mensaje: e.target.value})} placeholder="¿Cómo nos conociste o en qué podemos ayudarte?" rows={3} className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/50 transition-all resize-none placeholder:text-white/30" />
                    </div>
                    
                    {formError && <p role="alert" className="font-sans text-sm text-red-300">{formError}</p>}
                    <button onClick={handleSubmit} disabled={submitting || !form.nombre || !form.email} className="flex items-center justify-center gap-3 bg-gradient-to-r from-ndfm-gold to-ndfm-gold-light text-ndfm-dark font-sans font-black text-[15px] uppercase tracking-wider w-full py-4 rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:hover:scale-100 mt-6 group">
                      {submitting ? "Enviando..." : <>Enviar Mis Datos <Send size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></>}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
          
        </div>
      </div>
      <Footer />
    </div>
  );
}