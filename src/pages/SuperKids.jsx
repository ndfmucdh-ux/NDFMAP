import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { Users, Star, Heart, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { base44 } from "@/api/base44Client";

export default function SuperKids() {
  const [form, setForm] = useState({ parentName: "", childName: "", email: "", phone: "", age: "" });
  const [sent, setSent] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.parentName || !form.email) return;
    try {
      // Simulate form submission
      // Could connect to base44.entities.RegistroEvento or another entity
      setSent(true);
      base44.integrations.Core.SendEmail({
        to: form.email,
        subject: "¡Bienvenido a SuperKids!",
        body: `Hola ${form.parentName},\n\nNos emociona mucho saber que ${form.childName} se unirá a SuperKids.\nNuestro equipo de líderes te estará contactando pronto para darte todos los detalles.\n\n¡Bendiciones!`
      }).catch(console.error);
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-30 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.8)] to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="mt-8">
            <span className="inline-block bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">MINISTERIO INFANTIL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1 }}>SuperKids</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Formando la fe de los más pequeños con amor, creatividad y la Palabra de Dios.</p>
          </motion.div>
        </div>
      </div>

      <div className="py-20 px-6 lg:px-20 max-w-[1200px] mx-auto relative z-20 -mt-10">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: BookOpen, title: "Enseñanza Bíblica", desc: "Lecciones interactivas adaptadas a cada etapa de desarrollo." },
              { icon: Star, title: "Adoración Creativa", desc: "Música, arte y movimiento como formas de acercarse a Dios." },
              { icon: Heart, title: "Comunidad Segura", desc: "Un ambiente seguro, lleno de amor y cuidado pastoral verificado." },
              { icon: Users, title: "Padres Equipados", desc: "Recursos digitales para que el discipulado continúe en el hogar." },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8 hover:-translate-y-2 transition-transform duration-300 shadow-xl group">
                  <div className="w-14 h-14 rounded-2xl bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center mb-6 group-hover:bg-ndfm-gold group-hover:text-ndfm-dark transition-colors">
                    <Icon size={24} className="text-ndfm-gold group-hover:text-ndfm-dark" />
                  </div>
                  <h3 className="font-serif font-bold text-white text-[18px] mb-3">{item.title}</h3>
                  <p className="font-sans text-white/50 text-[13px] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </motion.div>

          <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="bg-gradient-to-br from-[#1A1714] to-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-ndfm-gold/10 rounded-full blur-3xl" />
            
            {sent ? (
              <div className="text-center py-10">
                <CheckCircle2 size={64} className="text-green-400 mx-auto mb-6" />
                <h3 className="font-serif font-bold text-white text-[24px] mb-2">¡Registro Exitoso!</h3>
                <p className="font-sans text-white/60 text-[15px]">Hemos enviado un correo con los detalles de bienvenida. Nos vemos el domingo.</p>
                <button onClick={() => setSent(false)} className="mt-8 text-ndfm-gold text-[13px] hover:underline font-bold">Registrar otro niño</button>
              </div>
            ) : (
              <>
                <h3 className="font-serif font-black text-white text-[28px] mb-2">¿Tu hijo quiere unirse?</h3>
                <p className="font-sans text-white/50 text-[14px] mb-8">Los domingos durante el servicio, contamos con SuperKids para niños de 2 a 12 años. Regístrate para un acceso rápido en recepción.</p>
                
                <form onSubmit={handleRegister} className="space-y-4 relative z-10">
                  <div className="grid grid-cols-2 gap-4">
                    <input required value={form.parentName} onChange={e=>setForm({...form, parentName: e.target.value})} placeholder="Tu Nombre (Padre/Madre)" className="w-full px-5 py-4 bg-black/30 border border-white/10 rounded-2xl text-white text-[14px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                    <input required value={form.childName} onChange={e=>setForm({...form, childName: e.target.value})} placeholder="Nombre del Niño/a" className="w-full px-5 py-4 bg-black/30 border border-white/10 rounded-2xl text-white text-[14px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" required value={form.age} onChange={e=>setForm({...form, age: e.target.value})} placeholder="Edad" className="w-full px-5 py-4 bg-black/30 border border-white/10 rounded-2xl text-white text-[14px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                    <input required value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} placeholder="Teléfono" className="w-full px-5 py-4 bg-black/30 border border-white/10 rounded-2xl text-white text-[14px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  </div>
                  <input type="email" required value={form.email} onChange={e=>setForm({...form, email: e.target.value})} placeholder="Correo Electrónico" className="w-full px-5 py-4 bg-black/30 border border-white/10 rounded-2xl text-white text-[14px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  
                  <button type="submit" className="w-full bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-black text-[15px] uppercase tracking-wider py-4 rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:-translate-y-1 transition-all mt-4">
                    Completar Registro Infantil
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

// Temporary icon mock for the file since BookOpen etc aren't imported if not used
import { BookOpen } from "lucide-react";