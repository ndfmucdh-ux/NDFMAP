import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { Crown, Heart, Sparkles, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import MinistryProgressPanel from "../components/MinistryProgressPanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import MinistryQuickActions from "../components/ministry/MinistryQuickActions";
import MinistryBadges from "../components/ministry/MinistryBadges";
import { base44 } from "@/api/base44Client";

export default function HijasDelRey() {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [sent, setSent] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    try {
      setSent(true);
      base44.integrations.Core.SendEmail({
        to: form.email,
        subject: "¡Bienvenida a Hijas del Rey!",
        body: `Hola ${form.name},\n\nQué alegría que quieras ser parte de Hijas del Rey.\nNos pondremos en contacto contigo pronto para darte los detalles de nuestro próximo encuentro de mujeres.\n\nEres amada, eres valiosa y tienes un propósito divino.\n\n¡Bendiciones!`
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
        <MobileHeader title="Hijas del Rey" />
        <EditableHeader 
          pageId="hijas-del-rey"
          icon={Crown}
          defaultTag="MINISTERIO DE MUJERES"
          defaultTitle="Hijas del Rey"
          defaultSubtitle="Mujeres que conocen su identidad, caminan en su llamado divino y transforman su entorno."
          defaultImage="https://images.unsplash.com/photo-1522881113653-999335ffcd66?w=1600&q=80"
        />
      </div>

      <div className="py-20 px-6 lg:px-20 max-w-[1200px] mx-auto relative z-20 -mt-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-6">
            {[
              { icon: Sparkles, title: "Identidad y Propósito", desc: "Descubrimos quiénes somos en el Padre, afirmando nuestra identidad y levantándonos con Poder y Gracia." },
              { icon: Users, title: "Comunidad Auténtica", desc: "No estás sola. Aquí encontrarás amigas, mentoras y hermanas que te acompañarán en cada etapa." },
              { icon: Crown, title: "Liderazgo Femenino", desc: "Equipamos a las mujeres para liderar con sabiduría en sus hogares, trabajos y ministerios." }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 flex gap-6 items-center group hover:border-[rgba(209,171,92,0.4)] hover:shadow-xl transition-all">
                  <div className="w-16 h-16 rounded-2xl bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold group-hover:text-ndfm-dark transition-colors shadow-inner">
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
                <h3 className="font-serif font-bold text-white text-[28px] mb-2">¡Bienvenida!</h3>
                <p className="font-sans text-white/60 text-[16px]">Revisa tu correo electrónico. Nos pondremos en contacto contigo para nuestro próximo evento.</p>
              </div>
            ) : (
              <div className="relative z-10">
                <h3 className="font-serif font-black text-white text-[32px] mb-2">¿Quieres unirte?</h3>
                <p className="font-sans text-white/50 text-[15px] mb-8">Nuestros encuentros y retiros de mujeres son transformadores. Déjanos tus datos para enviarte las próximas fechas.</p>
                
                <form onSubmit={handleRegister} className="space-y-4">
                  <input required value={form.name} onChange={e=>setForm({...form, name: e.target.value})} placeholder="Tu Nombre y Apellido" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <input type="email" required value={form.email} onChange={e=>setForm({...form, email: e.target.value})} placeholder="Correo Electrónico" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                    <input required value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} placeholder="Teléfono / WhatsApp" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  </div>
                  
                  <button type="submit" className="w-full flex items-center justify-center gap-3 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-black text-[16px] uppercase tracking-wider py-4 rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:-translate-y-1 transition-all mt-4">
                    Unirme a Hijas del Rey <ArrowRight size={18} />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
        <div className="mt-12 space-y-4">
          <MinistryDailyQuest
            ministryId="women"
            questTitle="Corona de Gracia"
            questDescription="Lee Proverbios 31:25 y comparte tu reflexión con una hermana"
            xpReward={30}
          />
          <MinistryBadges ministryType="women" />
          <MinistryQuickActions title="Conecta con tus Hermanas" />
        </div>
        <MinistryProgressPanel ministryId="hijas-del-rey" categoryName="Mujeres" title="Mi Progreso: Hijas del Rey" />
      </div>
      <Footer />
    </div>
  );
}