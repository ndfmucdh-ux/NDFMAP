import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Compass, Users, Calendar, MapPin, MessageSquare, ArrowRight, CheckCircle2, X, Star } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { toast } from "sonner";
import useNextWelcomeClass from "@/hooks/useNextWelcomeClass";

export default function PrimerosPasosHub() {
  const { user } = useAuth();
  const { data: nextClass } = useNextWelcomeClass();
  const [mentores, setMentores] = useState([]);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [showClassForm, setShowClassForm] = useState(false);
  const [classForm, setClassForm] = useState({ name: "", email: "", phone: "", date: "" });
  const [inscribiendo, setInscribiendo] = useState(false);



  const handleConnect = async (mentor) => {
    if (!user) {
      toast.error("Inicia sesión para conectarte con un mentor.");
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    try {
      // Simulate sending notification to both
      toast.success(`Hemos notificado a ${mentor.full_name} sobre tu interés. ¡Se pondrá en contacto pronto!`);
      setSent(true);
    } catch(e) {
      toast.error("No se pudo conectar con el mentor.");
    }
  };

  return (
    <div className="bg-ndfm-dark min-h-screen overflow-hidden font-serif text-white">
      <Nav />
      <MobileHeader title="Primeros Pasos" />
      <div className="legacy-page-hero relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto mb-4">
          <BackButton fallback="/" />
        </div>
        <EditableHeader 
          pageId="primeros-pasos-hub"
          icon={Star}
          defaultTag="NEW BELIEVERS HUB"
          defaultTitle="Clase Primeros Pasos"
          defaultSubtitle="Todo lo que necesitas para comenzar tu viaje espiritual. Clases, mentores y recursos para nuevos creyentes y visitantes."
          defaultImage="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
        />
      </div>

      <div className="py-8 lg:py-16 px-4 lg:px-20 max-w-[1200px] mx-auto">
        
        {/* Info Classes */}
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-12 mb-10 lg:mb-20 items-center">
          <div className="order-2 lg:order-1 relative h-56 lg:h-[400px] rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.2)] shadow-2xl">
            <img src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&q=80" alt="Clase" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
               <span className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] uppercase tracking-wider px-3 py-1 rounded-full mb-3 inline-block">Presencial</span>
               <h3 className="font-serif font-bold text-white text-[24px]">{nextClass ? `Próxima clase: ${nextClass.date}` : "Próximamente"}</h3>
            </div>
          </div>
          <div className="order-1 lg:order-2 space-y-6">
            <h2 className="font-serif font-black text-white text-[24px] lg:text-[32px] mb-4">¿De qué trata la clase?</h2>
            <p className="font-sans text-[15px] text-white/70 leading-relaxed mb-8">
              La Clase de Primeros Pasos está diseñada para ayudarte a entender la visión de NDFM, conocer los fundamentos de la fe cristiana y descubrir cómo puedes involucrarte en nuestra comunidad.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-ndfm-surface border border-white/10 p-4 rounded-2xl">
                <Calendar className="text-ndfm-gold" size={24} />
                <div>
                  <p className="font-sans font-bold text-white text-[14px]">{nextClass ? [nextClass.date, nextClass.time].filter(Boolean).join(" · ") : "Nueva clase muy pronto"}</p>
                  <p className="font-sans text-white/50 text-[12px]">{nextClass ? nextClass.title : "Mantente atento: anunciaremos la próxima fecha aquí."}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-ndfm-surface border border-white/10 p-4 rounded-2xl">
                <MapPin className="text-ndfm-gold" size={24} />
                <div>
                  <p className="font-sans font-bold text-white text-[14px]">{nextClass?.location || "Nación de Fe Michigan"}</p>
                  <p className="font-sans text-white/50 text-[12px]">1601 Arboretum Dr SE, Grand Rapids, Michigan 49546</p>
                </div>
              </div>
            </div>
            <button onClick={() => setShowClassForm(true)} className="mt-4 bg-ndfm-gold text-ndfm-dark px-8 py-3.5 rounded-full font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light transition-all w-full md:w-auto">
              {nextClass ? "Inscribirme en la Clase" : "Avísame cuando abra"}
            </button>
          </div>
        </div>

        <div className="border-t border-calm-line pt-6"><a href="/mentoria" className="text-calm-sage underline min-h-11 inline-flex items-center">Encuentra acompañamiento personal en Mentoría →</a></div>
      </div>

      {/* Class Registration Modal */}
      {showClassForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowClassForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[400px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Inscripción a Clase</h3>
              <button onClick={() => setShowClassForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={classForm.name} onChange={e => setClassForm({ ...classForm, name: e.target.value })} placeholder="Nombre Completo *" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[14px] outline-none focus:border-ndfm-gold" />
              <input value={classForm.email} onChange={e => setClassForm({ ...classForm, email: e.target.value })} type="email" placeholder="Correo Electrónico *" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[14px] outline-none focus:border-ndfm-gold" />
              <input value={classForm.phone} onChange={e => setClassForm({ ...classForm, phone: e.target.value })} placeholder="Teléfono" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[14px] outline-none focus:border-ndfm-gold" />
              <p className="font-sans text-[12px] text-white/50">{nextClass ? `Clase del ${nextClass.date}${nextClass.time ? ` · ${nextClass.time}` : ""}` : "Aún no hay fecha. Te avisaremos en cuanto se anuncie la próxima clase."}</p>

              <button 
                onClick={async () => {
                  if(!classForm.name || !classForm.email) return toast.error("Rellena los campos obligatorios");
                  setInscribiendo(true);
                  try {
                    await base44.entities.InscripcionClase.create({
                      user_name: classForm.name,
                      user_email: classForm.email,
                      phone: classForm.phone,
                      date: nextClass?.date || ""
                    });
                    toast.success(nextClass ? "¡Inscripción confirmada! Te esperamos en la clase." : "¡Listo! Te avisaremos cuando se anuncie la próxima clase.");
                    setShowClassForm(false);
                    setClassForm({ name: "", email: "", phone: "", date: "" });
                  } catch(e) {
                    toast.error("No se pudo completar la inscripción.");
                  }
                  setInscribiendo(false);
                }} 
                disabled={inscribiendo || !classForm.name || !classForm.email} 
                className="w-full py-3.5 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all flex items-center justify-center gap-2"
              >
                {inscribiendo ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Confirmar Inscripción"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}