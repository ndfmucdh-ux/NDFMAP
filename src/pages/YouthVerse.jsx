import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { Flame, Shield, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import MinistryProgressPanel from "../components/MinistryProgressPanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import MinistryQuickActions from "../components/ministry/MinistryQuickActions";
import MinistryBadges from "../components/ministry/MinistryBadges";
import { base44 } from "@/api/base44Client";

export default function YouthVerse() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", age: "" });
  const [sent, setSent] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    try {
      setSent(true);
      base44.integrations.Core.SendEmail({
        to: form.email,
        subject: "¡Bienvenido a YouthVerse!",
        body: `Hola ${form.name},\n\nNos emociona mucho que quieras ser parte de YouthVerse.\nNuestros líderes juveniles se pondrán en contacto contigo pronto para darte la bienvenida e invitarte a nuestra próxima reunión.\n\n¡Prepárate para lo que el Padre va a hacer!`
      }).catch(console.error);
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="YouthVerse" />
        <EditableHeader 
          pageId="youthverse"
          icon={Flame}
          defaultTag="MINISTERIO JUVENIL"
          defaultTitle="YouthVerse"
          defaultSubtitle="Una generación de jóvenes apasionados por el Padre, listos para impactar su mundo y vivir en identidad."
          defaultImage="https://images.unsplash.com/photo-1523580494112-071d16940a1c?w=1600&q=80"
        />
      </div>

      <div className="py-20 px-6 lg:px-20 max-w-[1200px] mx-auto relative z-20 -mt-10">
        <div className="grid lg:grid-cols-2 gap-12 items-stretch">
          
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="flex flex-col justify-center space-y-6">
            {[
              { icon: Shield, title: "Identidad de Hijo/a", desc: "Descubrimos quiénes somos realmente en Cristo, dejando atrás las etiquetas del mundo." },
              { icon: Flame, title: "Liderazgo Joven", desc: "No somos la iglesia del mañana, somos la iglesia de hoy. Equipamos líderes para influir." },
              { icon: Users, title: "Comunidad Real", desc: "Amistades genuinas, sin filtros. Un espacio donde perteneces y eres aceptado." }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 flex gap-6 items-center group hover:border-[rgba(209,171,92,0.4)] hover:shadow-xl transition-all">
                  <div className="w-16 h-16 rounded-2xl bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold group-hover:text-ndfm-dark transition-colors">
                    <Icon size={28} className="text-ndfm-gold group-hover:text-ndfm-dark" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-white text-[20px] mb-1 group-hover:text-ndfm-gold transition-colors">{item.title}</h3>
                    <p className="font-sans text-white/50 text-[14px] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>

          <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="bg-gradient-to-br from-[#1A1714] to-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden flex flex-col justify-center">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-ndfm-gold/20 rounded-full blur-3xl" />
            
            {sent ? (
              <div className="text-center py-10 relative z-10">
                <CheckCircle2 size={72} className="text-green-400 mx-auto mb-6" />
                <h3 className="font-serif font-bold text-white text-[28px] mb-2">¡Estás Dentro!</h3>
                <p className="font-sans text-white/60 text-[16px]">Te hemos enviado un correo de bienvenida. Nuestros líderes te contactarán pronto.</p>
              </div>
            ) : (
              <div className="relative z-10">
                <h3 className="font-serif font-black text-white text-[32px] mb-2">¿Eres joven y quieres conectar?</h3>
                <p className="font-sans text-white/50 text-[15px] mb-8">YouthVerse se reúne cada semana. Déjanos tus datos y te enviaremos todos los detalles sobre nuestros próximos encuentros.</p>
                
                <form onSubmit={handleRegister} className="space-y-4">
                  <input required value={form.name} onChange={e=>setForm({...form, name: e.target.value})} placeholder="Tu Nombre y Apellido" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <input type="email" required value={form.email} onChange={e=>setForm({...form, email: e.target.value})} placeholder="Correo" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                    <input required value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} placeholder="Teléfono / WhatsApp" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  </div>
                  
                  <input type="number" required value={form.age} onChange={e=>setForm({...form, age: e.target.value})} placeholder="¿Cuántos años tienes?" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  
                  <button type="submit" className="w-full flex items-center justify-center gap-3 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-black text-[16px] uppercase tracking-wider py-4 rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:-translate-y-1 transition-all mt-4">
                    Conectarme Ahora <ArrowRight size={18} />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
        <div className="mt-12 space-y-4">
          <MinistryDailyQuest
            ministryId="youth"
            questTitle="Desafío Generación Fuego"
            questDescription="Escucha el sermón de hoy y comparte un versículo con tu squad"
            xpReward={40}
          />
          <MinistryBadges ministryType="youth" />
          <MinistryQuickActions title="Conecta con tu Squad" />
        </div>
        <MinistryProgressPanel ministryId="youthverse" categoryName="Jóvenes" title="Mi Progreso: YouthVerse" />
      </div>
      <Footer />
    </div>
  );
}