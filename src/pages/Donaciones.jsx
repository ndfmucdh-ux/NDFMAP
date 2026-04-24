import React, { useState, useEffect } from "react";
import { Heart, FileText, Download, DollarSign, Calendar, Lock, ArrowRight, ShieldCheck, CreditCard, HandHeart, Target, Sparkles, Loader2 } from "lucide-react";
import DonacionesAnalytics from "../components/admin/DonacionesAnalytics";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion } from "framer-motion";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import GlassCard from "../components/shared/GlassCard";
import StatsRow from "../components/shared/StatsRow";
import Footer from "../components/Footer";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Donaciones() {
  const { user } = useAuth();
  const [proyectos, setProyectos] = useState([]);
  const [donaciones, setDonaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [donationCheckoutLoading, setDonationCheckoutLoading] = useState(false);

  useEffect(() => {
    const fetchFinances = async () => {
      const [proj] = await Promise.all([base44.entities.ProyectoFinanciero.list("-created_date", 50)]);
      setProyectos(proj);
      if (user) {
        const userDonations = await base44.entities.Donacion.filter({ user_email: user.email }, "-date", 50);
        setDonaciones(userDonations);
      }
      setLoading(false);
    };
    fetchFinances();
  }, [user]);

  const handleDownloadPDF = async (donacionId) => {
    setDownloadingId(donacionId);
    try {
      const response = await base44.functions.invoke("getDonationReceipt", { donacionId });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `comprobante_siembra_${donacionId}.pdf`;
      document.body.appendChild(a); a.click();
      window.URL.revokeObjectURL(url); document.body.removeChild(a);
    } catch(e) { alert("Error descargando el comprobante."); }
    setDownloadingId(null);
  };

  const handleSimulateDonation = async (proyecto) => {
    if (!user) return alert("Inicia sesión para sembrar");
    const amt = prompt("Ingresa el monto a sembrar (Simulación de pasarela de pago):");
    if (!amt || isNaN(amt)) return;
    const amountNum = parseFloat(amt);
    const newDonation = await base44.entities.Donacion.create({
      user_name: user.full_name || "Usuario", user_email: user.email, amount: amountNum,
      date: new Date().toISOString(), project_id: proyecto?.id || null, project_name: proyecto?.name || null, status: "completada"
    });
    if (proyecto) await base44.entities.ProyectoFinanciero.update(proyecto.id, { raised_amount: (proyecto.raised_amount || 0) + amountNum });
    setDonaciones([newDonation, ...donaciones]);
    alert("¡Siembra procesada con éxito! Gracias por tu generosidad.");
    window.location.reload();
  };

  const totalDonado = donaciones.reduce((acc, curr) => acc + curr.amount, 0);

  const handleSecureDonation = async () => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    const amt = prompt("Ingresa el monto a sembrar (USD):");
    if (!amt || isNaN(amt) || parseFloat(amt) <= 0) return;
    setDonationCheckoutLoading(true);
    try {
      const res = await base44.functions.invoke("createCheckout", {
        items: [{ name: "Siembra — Nación de Fe", quantity: 1, price: parseFloat(amt).toFixed(2) }],
        type: "donation",
      });
      if (res.data?.redirectUrl) {
        window.location.href = res.data.redirectUrl;
      } else {
        alert("Error al crear la sesión de pago.");
      }
    } catch (e) {
      console.error("Donation checkout error:", e);
      alert("Error al procesar. Intenta de nuevo.");
    }
    setDonationCheckoutLoading(false);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <PageHero
        pageId="donaciones" icon={HandHeart} tag="GENEROSIDAD" title="Siembras"
        subtitle="Tu generosidad hace posible que el mensaje de esperanza alcance a más personas y naciones."
        image="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
        mobileTitle="Donaciones"
      />

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest ministryId="siembra" questTitle="Generosidad Diaria" questDescription="Ora por las finanzas de la iglesia y bendice a alguien hoy" xpReward={15} />
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto">
        {user?.role === 'admin' && <div className="mb-12"><DonacionesAnalytics /></div>}

        {/* Impact Banner */}
        {user && (
          <AnimatedSection>
            <GlassCard glow className="p-8 mb-12 relative">
              <div className="absolute -top-10 -right-10 w-48 h-48 bg-ndfm-gold/[0.08] rounded-full blur-[100px]" />
              <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                <div className="flex-1">
                  <h2 className="font-serif font-bold text-white text-[24px] mb-2 flex items-center gap-3">
                    <Sparkles size={20} className="text-ndfm-gold" /> Mi Impacto Global
                  </h2>
                  <p className="font-sans text-[13px] text-white/50 mb-6">Gracias a tus aportes regulares, estamos sosteniendo ministerios, orfanatos y misiones alrededor del mundo.</p>
                  {donaciones.length > 0 && (
                    <button onClick={() => alert("Generando reporte anual...")} className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full flex items-center gap-2 transition-all hover:border-ndfm-gold/20">
                      <Download size={16} className="text-ndfm-gold" /> Reporte Anual de Impuestos
                    </button>
                  )}
                </div>
                <div className="w-full md:w-auto bg-black/30 border border-white/8 rounded-2xl p-6 text-center shrink-0 backdrop-blur-sm">
                  <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-[2px] mb-2">Sembrado este año</p>
                  <p className="font-serif font-black text-ndfm-gold text-[36px]">${totalDonado.toLocaleString()}</p>
                  <p className="font-sans text-[11px] text-green-400 mt-2 flex items-center justify-center gap-1"><ShieldCheck size={11}/> Deducible de Impuestos</p>
                </div>
              </div>
            </GlassCard>
          </AnimatedSection>
        )}

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Left: Payment & Projects */}
          <div className="lg:col-span-7 space-y-12">
            <AnimatedSection delay={0.1}>
              <h2 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-3">
                <CreditCard className="text-ndfm-gold" size={22} /> Sembrar en Línea
              </h2>
              <div className="space-y-4">
                {/* Primary: Secure online payment */}
                <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                  onClick={handleSecureDonation}
                  disabled={donationCheckoutLoading}
                  className="w-full relative h-24 bg-gradient-to-r from-ndfm-gold/10 to-amber-500/10 border border-ndfm-gold/30 hover:border-ndfm-gold/60 rounded-2xl flex items-center gap-5 px-6 group transition-all shadow-lg hover:shadow-[0_12px_40px_rgba(209,171,92,0.12)]">
                  <div className="w-14 h-14 rounded-xl bg-ndfm-gold/15 flex items-center justify-center shrink-0">
                    {donationCheckoutLoading ? <Loader2 size={24} className="text-ndfm-gold animate-spin" /> : <CreditCard size={24} className="text-ndfm-gold" />}
                  </div>
                  <div className="text-left">
                    <span className="font-sans font-bold text-white text-[15px] group-hover:text-ndfm-gold-light transition-colors">Pago Seguro en Línea</span>
                    <p className="font-sans text-white/40 text-[11px]">Tarjeta de crédito, débito y más opciones</p>
                  </div>
                  <ShieldCheck size={18} className="text-ndfm-gold/30 group-hover:text-ndfm-gold ml-auto shrink-0 transition-colors" />
                </motion.button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <motion.a whileHover={{ scale: 1.03, y: -4 }} whileTap={{ scale: 0.98 }}
                    href="https://app.autobooks.co/pay/nacion-de-fe-una-casa-de-hijos" target="_blank" rel="noopener noreferrer"
                    className="relative h-28 bg-white rounded-3xl overflow-hidden flex items-center justify-center group border border-ndfm-gold/10 shadow-lg hover:shadow-[0_12px_40px_rgba(209,171,92,0.15)] transition-shadow">
                    <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b97d02512_uuid873CAAE0-C908-4CAA-8513-11EA4C50DBF9code001library1type1mode1loctruecaptrue.jpeg" alt="Mercantile Bank" className="w-[80%] h-[80%] object-contain" />
                  </motion.a>
                  <motion.a whileHover={{ scale: 1.03, y: -4 }} whileTap={{ scale: 0.98 }}
                    href="https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec" target="_blank" rel="noopener noreferrer"
                    className="relative h-28 bg-[#2A303C] rounded-3xl overflow-hidden flex items-center justify-center group border border-ndfm-gold/10 shadow-lg hover:shadow-[0_12px_40px_rgba(209,171,92,0.15)] transition-shadow">
                    <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/95b7dfee1_Image5.jpg" alt="Tithe.ly" className="w-full h-full object-cover" />
                  </motion.a>
                </div>
              </div>

              {/* Bank Transfer */}
              <GlassCard className="mt-6 p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 bg-white rounded-xl overflow-hidden flex items-center justify-center shrink-0 p-1.5">
                    <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b97d02512_uuid873CAAE0-C908-4CAA-8513-11EA4C50DBF9code001library1type1mode1loctruecaptrue.jpeg" alt="Mercantile Bank" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-white text-[16px]">Transferencia Bancaria</h3>
                    <p className="font-sans text-[11px] text-white/40">Mercantile Bank — Nación de Fe Michigan</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                  {[
                    { label: "Nombre de la Cuenta", value: "Nacion De Fe Una Casa De Hijos" },
                    { label: "Banco", value: "Mercantile Bank of Michigan" },
                    { label: "Routing Number", value: "072413735", gold: true },
                    { label: "Account Number", value: "Contactar oficina", gold: true },
                  ].map(item => (
                    <div key={item.label} className="bg-black/20 border border-white/5 rounded-xl p-3">
                      <p className="font-sans text-white/40 text-[9px] uppercase tracking-[1px] mb-1">{item.label}</p>
                      <p className={`font-sans font-bold ${item.gold ? "text-ndfm-gold tracking-wider" : "text-white"}`}>{item.value}</p>
                    </div>
                  ))}
                </div>
                <p className="font-sans text-[10px] text-white/25 mt-3 text-center">Para obtener el número de cuenta completo, comunícate con la oficina de la iglesia.</p>
              </GlassCard>
            </AnimatedSection>

            {/* Projects */}
            <AnimatedSection delay={0.2}>
              <h2 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-3">
                <Target className="text-ndfm-gold" size={22} /> Proyectos del Reino
              </h2>
              <div className="space-y-5">
                {proyectos.length === 0 ? (
                  <p className="text-white/40 text-[14px]">No hay proyectos financieros activos en este momento.</p>
                ) : proyectos.map((p, i) => {
                  const percent = Math.min((p.raised_amount / p.target_amount) * 100, 100).toFixed(1);
                  return (
                    <AnimatedSection key={p.id} delay={i * 0.08}>
                      <GlassCard className="p-6 group">
                        <div className="flex flex-col md:flex-row gap-6">
                          {p.image_url && (
                            <div className="w-full md:w-32 h-32 rounded-2xl bg-black overflow-hidden shrink-0">
                              <img src={p.image_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="font-serif font-bold text-white text-[18px] mb-2 group-hover:text-ndfm-gold transition-colors">{p.name}</h3>
                            <p className="font-sans text-[13px] text-white/50 mb-4">{p.description}</p>
                            <div className="flex justify-between font-sans font-bold text-[12px] mb-2">
                              <span className="text-white">${p.raised_amount?.toLocaleString()}</span>
                              <span className="text-ndfm-gold">Meta: ${p.target_amount?.toLocaleString()}</span>
                            </div>
                            <div className="relative h-2 bg-white/8 rounded-full overflow-hidden mb-4">
                              <motion.div initial={{ width: 0 }} whileInView={{ width: `${percent}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeOut" }}
                                className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-ndfm-gold/60 to-ndfm-gold rounded-full" />
                            </div>
                            <button onClick={() => handleSimulateDonation(p)} className="text-[11px] font-sans font-bold bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark px-5 py-2.5 rounded-full transition-all border border-ndfm-gold/20 flex items-center gap-1 hover:scale-[1.03] active:scale-[0.97]">
                              Sembrar <ArrowRight size={12} />
                            </button>
                          </div>
                        </div>
                      </GlassCard>
                    </AnimatedSection>
                  );
                })}
              </div>
            </AnimatedSection>
          </div>

          {/* Right: History */}
          <div className="lg:col-span-5">
            <AnimatedSection delay={0.15} direction="right">
              <GlassCard glow className="p-8 min-h-[500px] flex flex-col relative">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03]"><FileText size={100} /></div>
                <h2 className="font-serif font-bold text-white text-[20px] mb-2 flex items-center gap-3 relative z-10">
                  <FileText className="text-ndfm-gold" size={20} /> Historial de Siembras
                </h2>
                <p className="font-sans text-[12px] text-white/40 mb-8 relative z-10">Comprobantes deducibles de impuestos automáticos.</p>
                {!user ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <Lock size={40} className="text-white/15 mb-3" />
                    <p className="text-white/35 text-[14px] font-serif">Inicia sesión para ver tu historial.</p>
                  </div>
                ) : donaciones.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <DollarSign size={40} className="text-white/15 mb-3" />
                    <p className="text-white/35 text-[14px] font-serif">Aún no tienes siembras registradas.</p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                    {donaciones.map((d, i) => (
                      <motion.div key={d.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                        className="bg-black/20 border border-white/5 rounded-2xl p-5 hover:border-ndfm-gold/20 transition-all group">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="font-serif font-bold text-white text-[16px]">${d.amount?.toFixed(2)} USD</p>
                            <p className="font-sans text-[11px] text-ndfm-gold tracking-wider uppercase mt-1">{d.project_name || "Ofrenda General"}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-sans text-[10px] text-white/40 flex items-center gap-1 justify-end"><Calendar size={10} /> {new Date(d.date).toLocaleDateString()}</p>
                            <span className="font-sans text-[9px] font-bold text-green-400 bg-green-500/10 px-2 py-0.5 rounded mt-1 inline-block uppercase">{d.status}</span>
                          </div>
                        </div>
                        <button onClick={() => handleDownloadPDF(d.id)} disabled={downloadingId === d.id}
                          className="w-full mt-2 flex items-center justify-center gap-2 font-sans font-bold text-[11px] bg-white/[0.03] hover:bg-white/[0.06] text-white/70 py-2.5 rounded-xl transition-all border border-white/8 group-hover:border-ndfm-gold/15">
                          {downloadingId === d.id ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Download size={13} className="text-ndfm-gold" />}
                          {downloadingId === d.id ? "Generando..." : "Descargar Comprobante PDF"}
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </AnimatedSection>
          </div>
        </div>

        {/* Closing verse */}
        <AnimatedSection delay={0.2} className="mt-20 text-center max-w-[600px] mx-auto border-t border-white/8 pt-16">
          <Heart size={28} className="text-ndfm-gold/30 mx-auto mb-5" />
          <h3 className="font-serif font-bold text-white text-[22px] mb-3">Gracias por tu generosidad</h3>
          <p className="font-serif text-white/50 text-[15px] leading-relaxed italic">
            "Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque el Padre ama al dador alegre."
            <br/><span className="text-ndfm-gold font-sans font-semibold text-[13px] not-italic mt-2 inline-block">— 2 Corintios 9:7</span>
          </p>
        </AnimatedSection>
      </div>
      <Footer />
    </div>
  );
}