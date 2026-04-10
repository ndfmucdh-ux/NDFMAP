import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { QrCode, Shield, CheckCircle2, UserCheck, UserX, AlertTriangle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CheckInScanner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adultEmail, setAdultEmail] = useState("");
  const [kidId, setKidId] = useState("");
  
  const [adultProfile, setAdultProfile] = useState(null);
  const [kids, setKids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statuses, setStatuses] = useState({}); // { [kidId]: 'checked_in' | 'checked_out' }
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('adult_email');
    const kId = params.get('kid_id');
    
    if (email) setAdultEmail(email);
    if (kId) setKidId(kId);
    
    const fetchData = async () => {
      setLoading(true);
      try {
        const today = new Date().toISOString().split('T')[0];
        
        if (email) {
          const res = await base44.entities.User.filter({ email }, "-created_date", 1);
          if (res.length > 0) setAdultProfile(res[0]);
          
          const family = await base44.entities.MiembroFamilia.filter({ adult_email: email });
          setKids(family);
          
          // Get today's check-ins
          const checks = await base44.entities.RegistroCheckIn.filter({ adult_email: email, date: today });
          const st = {};
          checks.forEach(c => {
             // get the latest status for each kid
             if (!st[c.kid_id] || new Date(c.created_date) > new Date(st[c.kid_id].ts)) {
               st[c.kid_id] = { status: c.status, ts: c.created_date };
             }
          });
          
          const finalStatuses = {};
          Object.keys(st).forEach(k => finalStatuses[k] = st[k].status);
          setStatuses(finalStatuses);
          
        } else if (kId) {
          const res = await base44.entities.MiembroFamilia.filter({ id: kId });
          if (res.length > 0) {
             setKids([res[0]]);
             const pRes = await base44.entities.User.filter({ email: res[0].adult_email }, "-created_date", 1);
             if (pRes.length > 0) setAdultProfile(pRes[0]);
             
             const checks = await base44.entities.RegistroCheckIn.filter({ kid_id: kId, date: today }, "-created_date", 1);
             if (checks.length > 0) {
                setStatuses({ [kId]: checks[0].status });
             }
          }
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    
    if (email || kId) fetchData();
    else setLoading(false);
    
  }, []);

  const handleCheck = async (kid, isCheckingIn) => {
    if (!user) return alert("Debes iniciar sesión para procesar un check-in.");
    setProcessing(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const timeStr = new Date().toLocaleTimeString();
      const statusStr = isCheckingIn ? "checked_in" : "checked_out";
      
      await base44.entities.RegistroCheckIn.create({
        kid_id: kid.id,
        kid_name: kid.name,
        adult_email: kid.adult_email,
        status: statusStr,
        date: today,
        time: timeStr,
        processed_by: user.email
      });
      
      setStatuses(prev => ({ ...prev, [kid.id]: statusStr }));
      alert(`¡${kid.name} ha sido ${isCheckingIn ? 'registrado(a) en entrada' : 'registrado(a) en salida'} con éxito!`);
    } catch(e) {
      alert("Hubo un error procesando el registro.");
    }
    setProcessing(false);
  };

  if (!adultEmail && !kidId) {
    return (
      <div className="bg-ndfm-dark min-h-screen font-serif flex flex-col">
        <Nav />
        <div className="flex-1 flex flex-col items-center justify-center py-32 px-6 text-center">
          <QrCode size={64} className="text-white/20 mb-6" />
          <h2 className="text-white text-[24px] font-bold mb-2">Escáner de Check-In</h2>
          <p className="text-white/50 text-[14px] max-w-[400px]">Usa la cámara de tu dispositivo para escanear el código QR de una familia o niño para procesar su entrada/salida.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden border-b border-[rgba(209,171,92,0.15)]">
        <div className="absolute inset-0">
           <img src="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1600&q=80" alt="Kids" className="w-full h-full object-cover opacity-10" />
           <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/10 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5">
              <Shield size={14}/> Kids Check-In
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(28px,4vw,42px)" }}>Control de Seguridad</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
          </div>
        </div>
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[800px] mx-auto">
        {loading ? (
          <div className="flex justify-center p-20"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : kids.length === 0 ? (
          <div className="bg-ndfm-surface border border-white/10 rounded-3xl p-10 text-center">
             <UserX size={48} className="text-white/20 mx-auto mb-4" />
             <p className="font-serif text-[18px] text-white">No se encontró información familiar.</p>
             <p className="font-sans text-[13px] text-white/50 mt-2">El perfil no tiene niños registrados o el código es inválido.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {adultProfile && (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-6 md:p-8 flex items-center gap-6 shadow-2xl">
                 <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-ndfm-gold/20 flex items-center justify-center shrink-0 border-2 border-ndfm-gold/50 overflow-hidden">
                   {adultProfile.avatar_url ? <img src={adultProfile.avatar_url} className="w-full h-full object-cover" /> : <span className="font-serif font-black text-[24px] text-ndfm-gold">{adultProfile.full_name?.charAt(0)}</span>}
                 </div>
                 <div>
                   <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">Padre / Tutor Autorizado</p>
                   <h2 className="font-serif font-black text-white text-[24px] md:text-[28px] leading-none mb-2">{adultProfile.full_name}</h2>
                   <p className="font-sans text-[13px] text-white/60">{adultProfile.email}</p>
                 </div>
              </div>
            )}
            
            <div className="space-y-4">
              <h3 className="font-serif font-bold text-white text-[20px] mb-4">Menores a Cargo ({kids.length})</h3>
              {kids.map(kid => {
                const status = statuses[kid.id] || "checked_out";
                const isCheckedIn = status === "checked_in";
                
                return (
                  <div key={kid.id} className={`bg-black/20 border rounded-2xl p-6 transition-all ${isCheckedIn ? 'border-green-500/30' : 'border-white/10'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-5">
                         <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center overflow-hidden border border-white/10 shrink-0">
                           {kid.avatar_url ? <img src={kid.avatar_url} className="w-full h-full object-cover" /> : <UserCheck size={24} className="text-white/40" />}
                         </div>
                         <div>
                           <h4 className="font-serif font-bold text-white text-[20px] mb-1">{kid.name}</h4>
                           {kid.allergies && (
                             <p className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold text-red-400 bg-red-500/10 px-2.5 py-1 rounded-md">
                               <AlertTriangle size={12} /> Alergias / Notas: {kid.allergies}
                             </p>
                           )}
                           {!kid.allergies && <p className="font-sans text-[12px] text-white/40">Sin notas médicas.</p>}
                         </div>
                      </div>
                      
                      <div className="flex items-center gap-3 w-full md:w-auto">
                        {!isCheckedIn ? (
                          <button 
                            onClick={() => handleCheck(kid, true)}
                            disabled={processing || !user}
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-white px-6 py-3 rounded-xl font-sans font-bold text-[13px] transition-colors"
                          >
                            <ArrowRight size={16} /> Check-In (Entrada)
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleCheck(kid, false)}
                            disabled={processing || !user}
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 px-6 py-3 rounded-xl font-sans font-bold text-[13px] transition-colors"
                          >
                            <CheckCircle2 size={16} className="text-green-400" /> Check-Out (Salida)
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}