import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";
import { DollarSign, CheckCircle, Shield, Star, Zap, Info } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { base44 } from "@/api/base44Client";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { useLanguage } from '@/context/LanguageContext';

export default function Suscripciones() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [form, setForm] = useState({ cashtag: "", receipt_number: "" });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [mySubscriptions, setMySubscriptions] = useState([]);

  useEffect(() => {
    if (user) {
      base44.entities.SuscripcionCashApp.filter({ user_email: user.email }, "-created_date", 100).then(setMySubscriptions).catch(() => {});
    }
  }, [user]);

  const plans = [
    {
      id: "basic",
      name: "Básico", nameEn: "Basic",
      price: 0,
      features: ["Acceso a servicios generales", "Calendario de eventos", "Comunidad y foros básicos"],
      featuresEn: ["Access to general services", "Event calendar", "Community and basic forums"],
      recommended: false
    },
    {
      id: "premium",
      name: "Premium", nameEn: "Premium",
      price: 15,
      features: ["Devocionales exclusivos", "Notas espirituales avanzadas", "Audios y predicaciones premium"],
      featuresEn: ["Exclusive devotionals", "Advanced spiritual notes", "Premium audio and messages"],
      recommended: true
    },
    {
      id: "pro",
      name: "Pro Inteligencia Artificial", nameEn: "AI Pro",
      price: 25,
      features: ["Todas las funciones Premium", "Uso avanzado del Agente de IA", "Generación de contenido ilimitado", "Soporte prioritario"],
      featuresEn: ["Every Premium feature", "Advanced AI assistant use", "Unlimited content generation", "Priority support"],
      recommended: false
    }
  ];

  const handleSubscribe = async () => {
    if (!form.receipt_number || !selectedPlan) return;
    setSubmitting(true);
    try {
      await base44.entities.SuscripcionCashApp.create({
        user_name: user?.full_name || "Usuario",
        user_email: user?.email,
        cashtag: form.cashtag,
        receipt_number: form.receipt_number,
        plan_name: selectedPlan.name,
        amount: selectedPlan.price
      });
      setSuccess(true);
      setSelectedPlan(null);
    } catch(e) {
      toast.error("Error al enviar la solicitud.");
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <MobileHeader title={lang === 'en' ? 'Subscriptions' : 'Suscripciones'} />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden shrink-0">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="suscripciones"
          icon={Star}
          defaultTag={lang === 'en' ? 'SUBSCRIPTIONS' : 'SUSCRIPCIONES'}
          defaultTitle={lang === 'en' ? 'Access Plans' : 'Planes de Acceso'}
          defaultSubtitle={lang === 'en' ? 'Access advanced features such as in-depth devotionals and AI tools.' : 'Accede a funciones avanzadas como devocionales profundos y herramientas con Inteligencia Artificial.'}
          defaultImage="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="suscripciones"
          questTitle="Explora Premium"
          questTitleEn="Explore Premium"
          questDescription="Conoce los beneficios de los planes avanzados de NDFM"
          questDescriptionEn="Discover the benefits of NDFM advanced plans"
          xpReward={10}
        />
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto flex-1 w-full">
        {success && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-8 text-center max-w-[600px] mx-auto mb-12">
            <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
            <h2 className="font-serif font-bold text-white text-[24px] mb-2">{lang === 'en' ? 'Payment Recorded' : 'Pago Registrado'}</h2>
            <p className="text-white/60 mb-6">{lang === 'en' ? 'We received your Cash App payment information. Our team will verify it and activate your subscription shortly.' : 'Hemos recibido la información de tu pago por Cash App. Nuestro equipo lo verificará y activará tu suscripción en breve.'}</p>
            <button onClick={() => setSuccess(false)} className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-full transition-colors">{lang === 'en' ? 'Back to plans' : 'Volver a los planes'}</button>
          </div>
        )}

        {mySubscriptions.length > 0 && (
           <div className="mb-12 bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 max-w-[800px] mx-auto">
             <h3 className="font-serif font-bold text-white text-[20px] mb-4">{lang === 'en' ? 'Your Subscriptions' : 'Tus Suscripciones'}</h3>
             <div className="space-y-3">
               {mySubscriptions.map(sub => (
                 <div key={sub.id} className="flex items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
                   <div>
                     <p className="font-bold text-white font-serif">{sub.plan_name} <span className="text-ndfm-gold">${sub.amount}</span></p>
                     <p className="text-[12px] text-white/50 font-sans">Recibo: {sub.receipt_number}</p>
                   </div>
                   <div>
                     <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full ${sub.status === 'aprobada' ? 'bg-green-500/20 text-green-400' : sub.status === 'rechazada' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                       {sub.status}
                     </span>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        )}

        {!selectedPlan ? (
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map(plan => (
              <div key={plan.id} className={`bg-ndfm-surface border ${plan.recommended ? 'border-ndfm-gold shadow-[0_0_30px_rgba(209,171,92,0.15)] scale-105 z-10' : 'border-[rgba(209,171,92,0.15)] hover:border-ndfm-gold/50'} rounded-3xl p-8 transition-all flex flex-col`}>
                {plan.recommended && (
                  <span className="bg-ndfm-gold text-ndfm-dark text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full w-fit mb-4">{lang === 'en' ? 'Recommended' : 'Recomendado'}</span>
                )}
                <h3 className="font-serif font-black text-white text-[24px] mb-2">{lang === 'en' ? plan.nameEn : plan.name}</h3>
                <div className="mb-6 flex items-baseline gap-1">
                  <span className="font-serif text-[42px] font-black text-ndfm-gold">${plan.price}</span>
                  <span className="text-white/50 text-[14px]">/{lang === 'en' ? 'month' : 'mes'}</span>
                </div>
                <div className="flex-1 space-y-4 mb-8">
                  {(lang === 'en' ? plan.featuresEn : plan.features).map((feat, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle size={16} className="text-ndfm-gold shrink-0 mt-0.5" />
                      <span className="text-white/70 text-[14px]">{feat}</span>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => {
                    if (plan.price === 0) {
                      toast("Ya tienes el plan básico activado.");
                    } else {
                      if (!user) {
                         toast.error("Debes iniciar sesión primero.");
                         base44.auth.redirectToLogin(window.location.href);
                         return;
                      }
                      setSelectedPlan(plan);
                      window.scrollTo({top:0, behavior:'smooth'});
                    }
                  }} 
                  className={`w-full py-4 rounded-xl font-sans font-bold text-[14px] transition-colors ${plan.recommended ? 'bg-ndfm-gold text-ndfm-dark hover:bg-ndfm-gold-light' : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'}`}
                >
                  {plan.price === 0 ? (lang === 'en' ? 'Current Plan' : 'Plan Actual') : (lang === 'en' ? 'Subscribe with Cash App' : 'Suscribirme con Cash App')}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[600px] mx-auto shadow-2xl">
            <h3 className="font-serif font-bold text-white text-[24px] mb-2">{lang === 'en' ? 'Complete Payment' : 'Completar Pago'}: {lang === 'en' ? selectedPlan.nameEn : selectedPlan.name}</h3>
            <p className="text-white/60 mb-8">{lang === 'en' ? `Pay $${selectedPlan.price} through Cash App and send us the receipt number to activate your account.` : `Paga $${selectedPlan.price} fácilmente a través de Cash App y envíanos el número de recibo para activar tu cuenta.`}</p>
            
            <div className="bg-[#00D632]/10 border border-[#00D632]/30 rounded-2xl p-6 mb-8 text-center">
              <DollarSign size={32} className="text-[#00D632] mx-auto mb-2" />
              <p className="text-white text-[15px] mb-2">Envía exactamente <strong className="text-ndfm-gold">${selectedPlan.price}</strong> a nuestro Cashtag:</p>
              <div className="bg-black/40 text-[#00D632] font-black text-[24px] py-3 rounded-xl tracking-wider select-all cursor-copy border border-[#00D632]/20 inline-block px-8">
                $NDFMChurch
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[12px] text-white/50 mb-2">Tu Cashtag (Ej: $JuanPerez) *</label>
                <input value={form.cashtag} onChange={e => setForm({...form, cashtag: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ndfm-gold focus:outline-none" placeholder="$TuCashtag" />
              </div>
              <div>
                <label className="block text-[12px] text-white/50 mb-2">Número de Recibo / Referencia de Cash App *</label>
                <input value={form.receipt_number} onChange={e => setForm({...form, receipt_number: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ndfm-gold focus:outline-none" placeholder="#XXXXX" />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button onClick={() => setSelectedPlan(null)} className="flex-1 bg-white/5 border border-white/10 text-white font-bold py-4 rounded-xl hover:bg-white/10 transition-colors">
                  {lang === 'en' ? 'Cancel' : 'Cancelar'}
                </button>
                <button onClick={handleSubscribe} disabled={submitting || !form.receipt_number} className="flex-1 bg-[#00D632] text-black font-bold py-4 rounded-xl hover:bg-[#00D632]/80 disabled:opacity-50 transition-colors">
                  {submitting ? (lang === 'en' ? 'Sending...' : 'Enviando...') : (lang === 'en' ? 'Confirm Payment' : 'Confirmar Pago')}
                </button>
              </div>
            </div>
            
            <div className="mt-6 flex items-start gap-2 bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
              <Info size={16} className="text-blue-400 mt-0.5 shrink-0" />
              <p className="text-[11px] text-blue-200">Una vez que envíes tu recibo, un administrador validará la transferencia y activará tus beneficios. Esto puede tardar algunas horas.</p>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}