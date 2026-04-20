import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { Heart, Users, BookOpen, ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import MinistryProgressPanel from "../components/MinistryProgressPanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import MinistryBadges from "../components/ministry/MinistryBadges";
import MinistryQuickActions from "../components/ministry/MinistryQuickActions";
import { base44 } from "@/api/base44Client";

export default function MatrimoniosInfluencia() {
  const [form, setForm] = useState({ coupleNames: "", email: "", phone: "", yearsMarried: "" });
  const [sent, setSent] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.coupleNames || !form.email) return;
    try {
      setSent(true);
      base44.integrations.Core.SendEmail({
        to: form.email,
        subject: "¡Bienvenidos a Matrimonios de Influencia!",
        body: `Hola ${form.coupleNames},\n\nNos alegra muchísimo que hayan decidido unirse a nuestra comunidad de Matrimonios de Influencia.\nNuestro equipo de liderazgo se comunicará con ustedes para invitarlos a nuestra próxima cena de parejas y darles más información.\n\nCreemos firmemente en lo que el Padre puede hacer a través de un matrimonio fundamentado en Él.\n\n¡Nos vemos pronto!`
      }).catch(console.error);
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Matrimonios" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="matrimonios-influencia"
          icon={Heart}
          defaultTag="MINISTERIO FAMILIAR"
          defaultTitle="Matrimonios de Influencia"
          defaultSubtitle="Parejas que construyen su hogar sobre la roca, amándose con el diseño del Padre y discipulando desde la familia."
          defaultImage="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1600&q=80"
        />
      </div>

      <div className="py-20 px-6 lg:px-20 max-w-[1200px] mx-auto relative z-20 -mt-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-8">
            {[
              { icon: BookOpen, title: "Fundamentos Bíblicos", desc: "No hay atajos para un gran matrimonio. Aprendemos principios prácticos y espirituales de la Palabra del Padre para aplicarlos día a día." },
              { icon: Users, title: "Consejería y Cuidado", desc: "Caminamos juntos en los momentos difíciles. Ofrecemos acompañamiento prematrimonial y matrimonial con pastores experimentados." },
              { icon: Heart, title: "Retiros y Cenas", desc: "Eventos especiales, retiros y veladas románticas para reavivar la llama, desconectar de la rutina y reconectar con tu cónyuge." }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 flex gap-6 items-start group hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.3)] transition-all">
                  <div className="w-16 h-16 rounded-2xl bg-ndfm-gold/10 border border-ndfm-gold/20 flex items-center justify-center shrink-0 group-hover:bg-ndfm-gold group-hover:text-ndfm-dark transition-colors shadow-inner">
                    <Icon size={28} className="text-ndfm-gold group-hover:text-ndfm-dark" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-white text-[20px] mb-2 group-hover:text-ndfm-gold transition-colors">{item.title}</h3>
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
                <h3 className="font-serif font-bold text-white text-[28px] mb-2">¡Súper!</h3>
                <p className="font-sans text-white/60 text-[16px]">Les hemos enviado un correo de bienvenida. Nuestros líderes matrimoniales los contactarán muy pronto.</p>
              </div>
            ) : (
              <div className="relative z-10">
                <h3 className="font-serif font-black text-white text-[32px] mb-2">Fortalezcan su matrimonio</h3>
                <p className="font-sans text-white/50 text-[15px] mb-8">Nos reunimos mensualmente para crecer juntos. Déjennos sus datos para invitarlos a la próxima reunión de parejas.</p>
                
                <form onSubmit={handleRegister} className="space-y-4">
                  <input required value={form.coupleNames} onChange={e=>setForm({...form, coupleNames: e.target.value})} placeholder="Nombres de ambos (Ej: Juan y María)" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <input type="email" required value={form.email} onChange={e=>setForm({...form, email: e.target.value})} placeholder="Correo principal" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                    <input required value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} placeholder="Teléfono" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  </div>
                  
                  <input type="number" required value={form.yearsMarried} onChange={e=>setForm({...form, yearsMarried: e.target.value})} placeholder="Años de matrimonio (Opcional)" className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-white text-[15px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                  
                  <button type="submit" className="w-full flex items-center justify-center gap-3 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-black text-[16px] uppercase tracking-wider py-4 rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:-translate-y-1 transition-all mt-4">
                    Unirnos al Grupo <ArrowRight size={18} />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
        <div className="mt-12 space-y-4">
          <MinistryDailyQuest
            ministryId="matrimonios"
            questTitle="Reto de Pareja"
            questDescription="Oren juntos 5 minutos y lean Efesios 5:25 — El amor que transforma"
            xpReward={35}
          />
          <MinistryBadges ministryType="women" />
          <MinistryQuickActions title="Fortalezcan su Matrimonio" actions={[
            { label: "Devocional", icon: require("lucide-react").BookOpen, href: "/devocionales", color: "from-purple-500/15 to-purple-500/5 border-purple-500/20 text-purple-400" },
            { label: "Oración", icon: require("lucide-react").Heart, href: "/oracion", color: "from-rose-500/15 to-rose-500/5 border-rose-500/20 text-rose-400" },
            { label: "Mentoría", icon: require("lucide-react").Users, href: "/mentoria", color: "from-sky-500/15 to-sky-500/5 border-sky-500/20 text-sky-400" },
            { label: "Calendario", icon: require("lucide-react").Calendar, href: "/calendario", color: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 text-emerald-400" },
          ]} />
        </div>
        <MinistryProgressPanel ministryId="matrimonios" categoryName="Matrimonios" title="Panel: Matrimonios de Influencia" />
      </div>
      <Footer />
    </div>
  );
}