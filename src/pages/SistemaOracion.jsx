import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { useState, useEffect } from "react";
import { Send, Heart, Users, Flame, BookOpen, HandHeart, Sparkles, Bell, CheckCircle2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import PullToRefresh from "../components/PullToRefresh";

const CATEGORIAS = ["Sanidad", "Familia", "Trabajo", "Fe", "Finanzas", "Otros"];

export default function SistemaOracion() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [peticiones, setPeticiones] = useState([]);
  const [form, setForm] = useState({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [notifyingId, setNotifyingId] = useState(null);
  const [tab, setTab] = useState("activo");
  const navigate = useNavigate();

  useEffect(() => {
    base44.entities.PeticionOracion.list("-created_date", 50).then(setPeticiones).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!form.texto) return;
    setSending(true);
    const created = await base44.entities.PeticionOracion.create({ ...form, praying_count: 0 });
    setPeticiones(prev => [created, ...prev]);
    
    try {
      const me = await base44.auth.me();
      if (me) {
        await base44.auth.updateMe({ points: (me.points || 0) + 10 });
      }
    } catch(e) {}
    
    setForm({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false });
    setSending(false);
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  const handlePray = async (p) => {
    const updated = await base44.entities.PeticionOracion.update(p.id, { praying_count: (p.praying_count || 0) + 1 });
    setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 }, colors: ['#D1AB5C', '#ffffff'] });
  };

  const handleAnswered = async (p) => {
    const updated = await base44.entities.PeticionOracion.update(p.id, { status: 'respondida' });
    setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 }, colors: ['#4ade80', '#ffffff', '#D1AB5C'] });
  };

  const displayedPeticiones = peticiones.filter(p => tab === 'activo' ? p.status !== 'respondida' : p.status === 'respondida');

  const handleNotifyPastoral = async (p) => {
    if (!p.created_by) return alert("Esta petición fue creada de forma anónima o sin cuenta registrada.");
    setNotifyingId(p.id);
    try {
      await base44.entities.Notificacion.create({
        title: "Estamos orando por ti",
        message: `El equipo pastoral de NDFM está intercediendo por tu petición: "${p.texto.substring(0, 50)}..."`,
        type: "sistema",
        date: new Date().toISOString(),
        read: false,
        user_email: p.created_by
      });
      alert("Notificación de oración enviada exitosamente al usuario.");
    } catch(e) {
      alert("Error enviando la notificación.");
    }
    setNotifyingId(null);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen overflow-hidden">
      <Nav />
        <div className="relative bg-ndfm-deeper py-32 pt-40 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <motion.img 
            initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 1.5 }}
            src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1800&q=85" 
            alt="Oración y Adoración" 
            className="w-full h-full object-cover opacity-30 mix-blend-luminosity" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/80 via-ndfm-dark/60 to-ndfm-dark" />
        </div>
        <MobileHeader title="Muro de Oración" />
        <div className="relative z-10 max-w-[800px] mx-auto">
          <div className="mb-6 hidden lg:block"><BackButton /></div>
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2.5 rounded-full mb-6 backdrop-blur-md">
              <Flame size={14} /> MINISTERIO DE INTERCESIÓN
            </span>
            <h1 className="font-serif font-black text-white mb-6" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1.05 }}>
              Muro de Oración
            </h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[22px] leading-relaxed max-w-[650px] mx-auto">
              No estás solo en tus batallas. Somos una familia que clama, intercede y cree en el poder milagroso de la oración unida.
            </p>
          </motion.div>
        </div>
      </div>

      <PullToRefresh onRefresh={async () => { const d = await base44.entities.PeticionOracion.list("-created_date", 50); setPeticiones(d); }} className="w-full">
      <div className="pb-24 px-6 lg:px-20 max-w-[1300px] mx-auto -mt-10 relative z-20">
        <div className="grid lg:grid-cols-12 gap-10">
          
          {/* Left Column: Form & Action Cards */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-[2.5rem] p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <Sparkles size={100} />
              </div>
              <h2 className="font-serif font-black text-white text-[28px] mb-2 relative z-10">Comparte tu carga</h2>
              <p className="font-sans text-ndfm-gold font-bold text-[12px] tracking-wider uppercase mb-8">Escribe tu petición aquí</p>
              
              <div className="space-y-5 relative z-10">
                <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre (Opcional)" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold transition-all placeholder:text-white/30" />
                <Select value={form.categoria} onValueChange={val => setForm({...form, categoria: val})}>
                  <SelectTrigger className="w-full px-5 py-7 font-sans text-[14px] text-white bg-black/30 border border-white/10 rounded-2xl shadow-none">
                    <SelectValue placeholder="Categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <textarea value={form.texto} onChange={e => setForm({...form, texto: e.target.value})} placeholder="Detalla tu petición de oración. Nuestro equipo estará orando por ti..." rows={4} className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold transition-all resize-none placeholder:text-white/30" />
                
                <label className="flex items-center gap-3 cursor-pointer bg-white/5 p-4 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                  <input type="checkbox" checked={form.anonimo} onChange={e => setForm({...form, anonimo: e.target.checked})} className="w-5 h-5 accent-ndfm-gold rounded cursor-pointer" />
                  <span className="font-sans font-bold text-[13px] text-white/80">Publicar de forma anónima</span>
                </label>
                
                <button onClick={handleSubmit} disabled={sending || !form.texto} className="flex items-center justify-center gap-3 bg-gradient-to-r from-ndfm-gold to-ndfm-gold-light text-ndfm-dark font-sans font-black text-[15px] uppercase tracking-wider px-8 py-4 w-full rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:hover:scale-100 mt-4 group">
                  {sent ? "¡Elevada al Padre!" : sending ? "Enviando..." : <><Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Enviar Petición</>}
                </button>
              </div>
            </motion.div>

            {/* Action Cards */}
            <div className="grid grid-cols-2 gap-4">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
                className="bg-ndfm-surface border border-white/10 hover:border-ndfm-gold/50 rounded-3xl p-6 text-center cursor-pointer group transition-all" onClick={() => { navigate("/voluntarios"); window.scrollTo(0,0); }}>
                <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <HandHeart size={24} className="text-ndfm-gold" />
                </div>
                <h3 className="font-serif font-bold text-white text-[16px] mb-1">Ser Intercesor</h3>
                <p className="font-sans text-ndfm-gold text-[11px] font-bold uppercase tracking-wider">Únete al equipo →</p>
              </motion.div>
              
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
                className="bg-ndfm-surface border border-white/10 hover:border-ndfm-gold/50 rounded-3xl p-6 text-center cursor-pointer group transition-all" onClick={() => { navigate("/devocionales"); window.scrollTo(0,0); }}>
                <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <BookOpen size={24} className="text-ndfm-gold" />
                </div>
                <h3 className="font-serif font-bold text-white text-[16px] mb-1">Palabra de Fe</h3>
                <p className="font-sans text-ndfm-gold text-[11px] font-bold uppercase tracking-wider">Leer Devocional →</p>
              </motion.div>
            </div>
          </div>

          {/* Right Column: Wall */}
          <div className="lg:col-span-7 md:mt-10 lg:mt-0">
            <div className="flex items-center justify-between mb-8 px-2 flex-wrap gap-4">
              <div className="flex gap-6 border-b border-white/10 pb-2 w-full sm:w-auto">
                <button onClick={() => setTab("activo")} className={`font-serif font-black text-[22px] md:text-[28px] flex items-center gap-3 transition-colors ${tab === "activo" ? "text-white" : "text-white/40 hover:text-white/70"}`}>
                  Muro Activo {tab === "activo" && <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span></span>}
                </button>
                <button onClick={() => setTab("respondidas")} className={`font-serif font-black text-[22px] md:text-[28px] transition-colors ${tab === "respondidas" ? "text-ndfm-gold" : "text-white/40 hover:text-white/70"}`}>
                  Testimonios
                </button>
              </div>
              <span className="bg-ndfm-surface border border-ndfm-gold/30 text-ndfm-gold font-sans font-bold text-[12px] px-4 py-1.5 rounded-full shadow-lg">
                {displayedPeticiones.length} {tab === 'activo' ? 'Clamores' : 'Milagros'}
              </span>
            </div>
            
            <div className="space-y-5">
              <AnimatePresence>
                {displayedPeticiones.map((p, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    key={p.id} 
                    className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-6 md:p-8 flex gap-5 items-start hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_10px_40px_rgba(0,0,0,0.3)] transition-all group"
                  >
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <span className="font-sans font-black text-ndfm-dark text-[10px] uppercase tracking-widest bg-ndfm-gold px-3 py-1 rounded-full shadow-md">{p.categoria}</span>
                        <span className="font-sans font-bold text-[13px] text-white/80 flex items-center gap-2">
                          <Users size={14} className="text-white/40" /> {p.anonimo ? "Hermano(a) en Cristo" : p.nombre || "Hermano(a) en Cristo"}
                        </span>
                        {p.created_date && <span className="font-sans text-[11px] text-white/30 md:ml-auto">{new Date(p.created_date).toLocaleDateString()}</span>}
                      </div>
                      <p className="font-serif text-white/90 text-[16px] md:text-[18px] leading-relaxed mb-4 italic">"{p.texto}"</p>
                    </div>
                    
                    <div className="flex flex-col gap-2 shrink-0">
                      <button 
                        onClick={() => handlePray(p)} 
                        className={`flex flex-col items-center justify-center gap-2 w-[72px] h-[72px] rounded-2xl transition-all shadow-lg border ${p.praying_count > 0 ? 'bg-ndfm-gold/10 border-ndfm-gold/40 text-ndfm-gold' : 'bg-black/30 border-white/10 text-white/40 hover:bg-ndfm-gold/10 hover:border-ndfm-gold/40 hover:text-ndfm-gold'}`}
                      >
                        <Heart size={24} className={p.praying_count > 0 ? "fill-ndfm-gold" : ""} />
                        <span className="font-sans text-[13px] font-black">{p.praying_count || 0}</span>
                      </button>
                      
                      {isAdmin && p.created_by && tab === "activo" && (
                        <>
                        <button 
                          onClick={() => handleNotifyPastoral(p)}
                          disabled={notifyingId === p.id}
                          className="flex items-center justify-center gap-1 w-[72px] py-2 rounded-xl bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark transition-colors font-sans text-[9px] uppercase font-bold text-center leading-tight disabled:opacity-50"
                          title="Enviar Notificación Privada"
                        >
                          {notifyingId === p.id ? "..." : <><Bell size={12}/> Notificar</>}
                        </button>
                        <button 
                          onClick={() => handleAnswered(p)}
                          className="flex items-center justify-center gap-1 w-[72px] py-2 rounded-xl bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-white transition-colors font-sans text-[9px] uppercase font-bold text-center leading-tight mt-2"
                          title="Marcar como Respondida"
                        >
                          <CheckCircle2 size={12}/> Milagro
                        </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {peticiones.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-ndfm-surface rounded-[2.5rem] border border-white/5">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
                    <Heart size={40} className="text-ndfm-gold/50" />
                  </div>
                  <h3 className="font-serif font-bold text-white text-[24px] mb-2">Sé el primero</h3>
                  <p className="font-serif text-white/50 text-[18px]">Comparte tu petición y dejemos que Dios obre.</p>
                </motion.div>
              )}
            </div>
          </div>
          
        </div>
      </div>
      </PullToRefresh>
      <Footer />
    </div>
  );
}