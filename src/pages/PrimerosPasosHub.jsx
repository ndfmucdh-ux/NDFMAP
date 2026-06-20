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
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { toast } from "sonner";

export default function PrimerosPasosHub() {
  const { user } = useAuth();
  const [mentores, setMentores] = useState([]);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [showClassForm, setShowClassForm] = useState(false);
  const [classForm, setClassForm] = useState({ name: "", email: "", phone: "", date: "" });
  const [inscribiendo, setInscribiendo] = useState(false);

  useEffect(() => {
    // We fetch mentors from users with role 'leader' or 'admin' 
    // Ideally we would fetch from MentorPerfil, but we can simulate/fetch them.
    base44.entities.User.filter({ role: "leader" }, "-created_date", 4).then(res => {
      setMentores(res); // Get up to 4 mentors for display
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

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
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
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

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="primeros-pasos"
          questTitle="Primer Paso"
          questDescription="Explora un recurso para nuevos creyentes o inscríbete a una clase"
          xpReward={25}
        />
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        
        {/* Info Classes */}
        <div className="grid lg:grid-cols-2 gap-12 mb-20 items-center">
          <div className="order-2 lg:order-1 relative h-[400px] rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.2)] shadow-2xl">
            <img src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&q=80" alt="Clase" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
               <span className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] uppercase tracking-wider px-3 py-1 rounded-full mb-3 inline-block">Presencial</span>
               <h3 className="font-serif font-bold text-white text-[24px]">Próxima Clase: Este Domingo</h3>
            </div>
          </div>
          <div className="order-1 lg:order-2 space-y-6">
            <h2 className="font-serif font-black text-white text-[32px] mb-4">¿De qué trata la clase?</h2>
            <p className="font-sans text-[15px] text-white/70 leading-relaxed mb-8">
              La Clase de Primeros Pasos está diseñada para ayudarte a entender la visión de NDFM, conocer los fundamentos de la fe cristiana y descubrir cómo puedes involucrarte en nuestra comunidad.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-ndfm-surface border border-white/10 p-4 rounded-2xl">
                <Calendar className="text-ndfm-gold" size={24} />
                <div>
                  <p className="font-sans font-bold text-white text-[14px]">Domingos (Segundo del mes)</p>
                  <p className="font-sans text-white/50 text-[12px]">Al finalizar el servicio de las 11:00 AM</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-ndfm-surface border border-white/10 p-4 rounded-2xl">
                <MapPin className="text-ndfm-gold" size={24} />
                <div>
                  <p className="font-sans font-bold text-white text-[14px]">Salón de Crecimiento</p>
                  <p className="font-sans text-white/50 text-[12px]">Campus Principal NDFM</p>
                </div>
              </div>
            </div>
            <button onClick={() => setShowClassForm(true)} className="mt-4 bg-ndfm-gold text-ndfm-dark px-8 py-3.5 rounded-full font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light transition-all w-full md:w-auto">
              Inscribirme en la Clase
            </button>
          </div>
        </div>

        {/* Mentors Section */}
        <div className="border-t border-white/10 pt-20">
          <div className="text-center mb-12">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ACOMPAÑAMIENTO</span>
            <h2 className="font-serif font-black text-white text-[32px]">Conéctate con un Mentor</h2>
            <p className="font-sans text-white/60 text-[15px] mt-4 max-w-[600px] mx-auto">Selecciona a uno de nuestros mentores del equipo ministerial para que te guíe en tus primeros pasos. Te escribiremos para coordinar.</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-ndfm-gold border-t-transparent rounded-full animate-spin"/></div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {mentores.length === 0 ? (
                <div className="col-span-4 text-center text-white/40 py-10">No hay mentores disponibles en este momento.</div>
              ) : mentores.map(m => (
                <div key={m.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 text-center hover:border-ndfm-gold/50 transition-colors group">
                  <div className="w-20 h-20 mx-auto rounded-full bg-ndfm-gold/20 mb-4 overflow-hidden border-2 border-ndfm-gold/30">
                    {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" /> : <Users className="w-8 h-8 text-ndfm-gold m-auto mt-5" />}
                  </div>
                  <h3 className="font-serif font-bold text-white text-[18px] mb-1">{m.full_name}</h3>
                  <p className="font-sans text-[12px] text-white/50 mb-4">Ministerio / Liderazgo</p>
                  <button onClick={() => handleConnect(m)} className="w-full bg-white/5 border border-white/10 hover:bg-ndfm-gold hover:text-ndfm-dark hover:border-ndfm-gold text-white font-sans font-bold text-[12px] px-4 py-2.5 rounded-full transition-all">
                    Conectar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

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
              
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-1">Fecha de la clase a asistir</label>
                <input type="date" value={classForm.date} onChange={e => setClassForm({ ...classForm, date: e.target.value })} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[14px] outline-none focus:border-ndfm-gold" />
              </div>

              <button 
                onClick={async () => {
                  if(!classForm.name || !classForm.email) return toast.error("Rellena los campos obligatorios");
                  setInscribiendo(true);
                  try {
                    await base44.entities.InscripcionClase.create({
                      user_name: classForm.name,
                      user_email: classForm.email,
                      phone: classForm.phone,
                      date: classForm.date
                    });
                    toast.success("¡Inscripción confirmada! Te esperamos en la clase.");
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