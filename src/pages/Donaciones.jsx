import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Heart, FileText, Download, TrendingUp, DollarSign, Calendar, Lock, ArrowRight, ShieldCheck, CreditCard, RefreshCw, HandHeart, Target, BarChart3 } from "lucide-react";
import DonacionesAnalytics from "../components/admin/DonacionesAnalytics";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion } from "framer-motion";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Donaciones() {
  const { user } = useAuth();
  const [proyectos, setProyectos] = useState([]);
  const [donaciones, setDonaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const fetchFinances = async () => {
      try {
        const [proj] = await Promise.all([
          base44.entities.ProyectoFinanciero.list("-created_date", 50)
        ]);
        setProyectos(proj);

        if (user) {
          const userDonations = await base44.entities.Donacion.filter({ user_email: user.email }, "-date", 50);
          setDonaciones(userDonations);
        }
      } catch(e) {}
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
      a.href = url;
      a.download = `comprobante_siembra_${donacionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch(e) {
      alert("Error descargando el comprobante.");
    }
    setDownloadingId(null);
  };

  const handleSimulateDonation = async (proyecto) => {
    if (!user) return alert("Inicia sesión para sembrar");
    const amt = prompt("Ingresa el monto a sembrar (Simulación de pasarela de pago):");
    if (!amt || isNaN(amt)) return;

    try {
      const amountNum = parseFloat(amt);
      const newDonation = await base44.entities.Donacion.create({
        user_name: user.full_name || "Usuario",
        user_email: user.email,
        amount: amountNum,
        date: new Date().toISOString(),
        project_id: proyecto ? proyecto.id : null,
        project_name: proyecto ? proyecto.name : null,
        status: "completada"
      });
      
      if (proyecto) {
         await base44.entities.ProyectoFinanciero.update(proyecto.id, { raised_amount: (proyecto.raised_amount || 0) + amountNum });
      }

      setDonaciones([newDonation, ...donaciones]);
      alert("Siembra procesada con éxito. ¡Gracias por tu generosidad!");
      window.location.reload();
    } catch(e) {}
  };

  const totalDonado = donaciones.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="bg-ndfm-dark min-h-screen font-serif text-white">
      <Nav />
      <MobileHeader title="Donaciones" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="donaciones"
          icon={HandHeart}
          defaultTag="GENEROSIDAD"
          defaultTitle="Siembras"
          defaultSubtitle="Tu generosidad hace posible que el mensaje de esperanza alcance a más personas y naciones."
          defaultImage="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="siembra"
          questTitle="Generosidad Diaria"
          questDescription="Ora por las finanzas de la iglesia y bendice a alguien hoy"
          xpReward={15}
        />
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        
        {/* Admin Analytics Dashboard */}
        {user?.role === 'admin' && (
          <div className="mb-12">
            <DonacionesAnalytics />
          </div>
        )}
        
        {user && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 mb-12 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center gap-8">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-ndfm-gold/20 rounded-full blur-3xl" />
            <div className="flex-1">
              <h2 className="font-serif font-bold text-white text-[24px] mb-2 flex items-center gap-3">Mi Impacto Global</h2>
              <p className="font-sans text-[13px] text-white/60 mb-6">Gracias a tus aportes regulares, estamos sosteniendo ministerios, orfanatos y misiones alrededor del mundo.</p>
              
              <div className="flex flex-wrap gap-4">
                {donaciones.length > 0 && (
                  <button onClick={() => alert("Generando reporte anual para impuestos...")} className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full flex items-center gap-2 transition-all">
                    <Download size={16} /> Obtener Reporte Anual de Impuestos
                  </button>
                )}
              </div>
            </div>
            
            <div className="w-full md:w-auto bg-black/40 border border-white/10 rounded-2xl p-6 text-center shrink-0">
              <p className="font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Sembrado este año</p>
              <p className="font-serif font-black text-ndfm-gold text-[36px]">${totalDonado.toLocaleString()}</p>
              <p className="font-sans text-[12px] text-green-400 mt-2 flex items-center justify-center gap-1"><ShieldCheck size={12}/> Deducible de Impuestos</p>
            </div>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Proyectos y Plataformas */}
          <div className="lg:col-span-7 space-y-12">
            <div>
              <h2 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-3">
                <CreditCard className="text-ndfm-gold" size={24} /> Sembrar en Línea
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a href="https://app.autobooks.co/pay/nacion-de-fe-una-casa-de-hijos" target="_blank" rel="noopener noreferrer" className="relative h-28 bg-white rounded-3xl overflow-hidden hover:scale-[1.03] hover:shadow-[0_12px_40px_rgba(209,171,92,0.2)] transition-all duration-300 flex items-center justify-center group border border-[rgba(209,171,92,0.2)]">
                  <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b97d02512_uuid873CAAE0-C908-4CAA-8513-11EA4C50DBF9code001library1type1mode1loctruecaptrue.jpeg" alt="Mercantile Bank" className="w-[80%] h-[80%] object-contain" />
                </a>
                
                <a href="https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec" target="_blank" rel="noopener noreferrer" className="relative h-28 bg-[#2A303C] rounded-3xl overflow-hidden hover:scale-[1.03] hover:shadow-[0_12px_40px_rgba(209,171,92,0.2)] transition-all duration-300 flex items-center justify-center group border border-[rgba(209,171,92,0.2)]">
                  <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/95b7dfee1_Image5.jpg" alt="Tithe.ly" className="w-full h-full object-cover" />
                </a>
              </div>

              {/* Bank Transfer Section */}
              <div className="mt-6 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6">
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
                  <div className="bg-black/20 border border-white/8 rounded-xl p-3">
                    <p className="font-sans text-white/40 text-[10px] uppercase tracking-wider mb-1">Nombre de la Cuenta</p>
                    <p className="font-sans font-bold text-white">Nacion De Fe Una Casa De Hijos</p>
                  </div>
                  <div className="bg-black/20 border border-white/8 rounded-xl p-3">
                    <p className="font-sans text-white/40 text-[10px] uppercase tracking-wider mb-1">Banco</p>
                    <p className="font-sans font-bold text-white">Mercantile Bank of Michigan</p>
                  </div>
                  <div className="bg-black/20 border border-white/8 rounded-xl p-3">
                    <p className="font-sans text-white/40 text-[10px] uppercase tracking-wider mb-1">Routing Number</p>
                    <p className="font-sans font-bold text-ndfm-gold tracking-wider">072413735</p>
                  </div>
                  <div className="bg-black/20 border border-white/8 rounded-xl p-3">
                    <p className="font-sans text-white/40 text-[10px] uppercase tracking-wider mb-1">Account Number</p>
                    <p className="font-sans font-bold text-ndfm-gold tracking-wider">Contactar oficina</p>
                  </div>
                </div>
                <p className="font-sans text-[10px] text-white/30 mt-3 text-center">Para obtener el número de cuenta completo, comunícate con la oficina de la iglesia.</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif font-bold text-white text-[22px] flex items-center gap-3">
                  <Target className="text-ndfm-gold" size={24} /> Proyectos del Reino
                </h2>
              </div>
              
              <div className="space-y-6">
                {proyectos.length === 0 ? (
                  <p className="text-white/40 text-[14px]">No hay proyectos financieros activos en este momento.</p>
                ) : proyectos.map(p => {
                  const percent = Math.min((p.raised_amount / p.target_amount) * 100, 100).toFixed(1);
                  return (
                    <div key={p.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 group transition-all hover:border-[rgba(209,171,92,0.4)]">
                      <div className="flex flex-col md:flex-row gap-6">
                        {p.image_url && (
                          <div className="w-full md:w-32 h-32 rounded-2xl bg-black overflow-hidden shrink-0">
                            <img src={p.image_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-serif font-bold text-white text-[18px] mb-2">{p.name}</h3>
                          <p className="font-sans text-[13px] text-white/60 mb-4">{p.description}</p>
                          
                          <div className="flex justify-between font-sans font-bold text-[12px] mb-2">
                            <span className="text-white">${p.raised_amount.toLocaleString()}</span>
                            <span className="text-ndfm-gold">Meta: ${p.target_amount.toLocaleString()}</span>
                          </div>
                          
                          <div className="relative h-2.5 bg-white/10 rounded-full overflow-hidden mb-4 border border-white/5">
                            <div 
                              className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-ndfm-gold/50 to-ndfm-gold rounded-full"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          
                          <button onClick={() => handleSimulateDonation(p)} className="text-[11px] font-sans font-bold bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark px-4 py-2 rounded-full transition-colors border border-ndfm-gold/20 flex items-center gap-1">
                            Sembrar en este proyecto <ArrowRight size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Historial y Comprobantes */}
          <div className="lg:col-span-5">
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden h-full min-h-[500px] flex flex-col">
              <div className="absolute top-0 right-0 p-6 opacity-5">
                <FileText size={100} />
              </div>
              <h2 className="font-serif font-bold text-white text-[22px] mb-2 relative z-10 flex items-center gap-3">
                <FileText className="text-ndfm-gold" size={24} /> Historial de Siembras
              </h2>
              <p className="font-sans text-[12px] text-white/50 mb-8 relative z-10">Obtén tus comprobantes deducibles de impuestos automáticos.</p>

              {!user ? (
                 <div className="flex-1 flex flex-col items-center justify-center text-center">
                   <Lock size={40} className="text-white/20 mb-3" />
                   <p className="text-white/40 text-[14px]">Inicia sesión para ver tu historial y descargar comprobantes.</p>
                 </div>
              ) : donaciones.length === 0 ? (
                 <div className="flex-1 flex flex-col items-center justify-center text-center">
                   <DollarSign size={40} className="text-white/20 mb-3" />
                   <p className="text-white/40 text-[14px]">Aún no tienes siembras registradas en el sistema.</p>
                 </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                  {donaciones.map(d => (
                    <div key={d.id} className="bg-black/20 border border-white/5 rounded-2xl p-5 hover:border-ndfm-gold/30 transition-all group">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-serif font-bold text-white text-[16px]">${d.amount.toFixed(2)} USD</p>
                          <p className="font-sans text-[11px] text-ndfm-gold tracking-wider uppercase mt-1">{d.project_name || "Ofrenda General"}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-sans text-[10px] text-white/40 flex items-center gap-1 justify-end">
                            <Calendar size={10} /> {new Date(d.date).toLocaleDateString()}
                          </p>
                          <span className="font-sans text-[9px] font-bold text-green-400 bg-green-500/10 px-2 py-0.5 rounded mt-1 inline-block uppercase">
                            {d.status}
                          </span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleDownloadPDF(d.id)}
                        disabled={downloadingId === d.id}
                        className="w-full mt-2 flex items-center justify-center gap-2 font-sans font-bold text-[11px] bg-white/5 hover:bg-white/10 text-white/80 py-2.5 rounded-xl transition-all border border-white/10 group-hover:border-ndfm-gold/20"
                      >
                        {downloadingId === d.id ? (
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : <Download size={13} className="text-ndfm-gold" />}
                        {downloadingId === d.id ? "Generando..." : "Descargar Comprobante PDF"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-20 text-center max-w-[600px] mx-auto border-t border-white/10 pt-16">
          <Heart size={32} className="text-ndfm-gold/40 mx-auto mb-5" />
          <h3 className="font-serif font-bold text-white text-[22px] mb-3">Gracias por tu generosidad</h3>
          <p className="font-serif text-white/60 text-[15px] leading-relaxed italic">
            "Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque el Padre ama al dador alegre." <br/><span className="text-ndfm-gold font-sans font-semibold text-[13px] not-italic mt-2 inline-block">— 2 Corintios 9:7</span>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}