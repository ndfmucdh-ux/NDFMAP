import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { useState, useEffect } from "react";
import { Send, Heart, Users, Flame, BookOpen, HandHeart, Sparkles, Bell, CheckCircle2, Wand2, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import PullToRefresh from "../components/PullToRefresh";
import RealTimePrayerWidget from "@/components/oracion/RealTimePrayerWidget";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const CATEGORIAS = ["Sanidad", "Familia", "Trabajo", "Fe", "Finanzas", "Otros"];

export default function SistemaOracion() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [peticiones, setPeticiones] = useState([]);
  const [form, setForm] = useState({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false, privacy: "publica" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [notifyingId, setNotifyingId] = useState(null);
  const [tab, setTab] = useState("activo");
  const [aiGeneratingId, setAiGeneratingId] = useState(null);
  const [aiReflection, setAiReflection] = useState(null);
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
    
    setForm({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false, privacy: "publica" });
    setSending(false);
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  const handlePray = async (p) => {
    const newBy = [...(p.praying_by || [])];
    if (user?.email && !newBy.includes(user.email)) newBy.push(user.email);
    const updated = await base44.entities.PeticionOracion.update(p.id, { praying_count: (p.praying_count || 0) + 1, praying_by: newBy });
    setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 }, colors: ['#D1AB5C', '#ffffff'] });
    // Notify petition author
    if (p.created_by && p.created_by !== user?.email) {
      base44.entities.Notificacion.create({ title: "Alguien está orando por ti", message: `${user?.full_name || "Un hermano(a)"} está intercediendo por tu petición.`, type: "sistema", date: new Date().toISOString(), user_email: p.created_by }).catch(() => {});
    }
  };

  const handleAnswered = async (p) => {
    const updated = await base44.entities.PeticionOracion.update(p.id, { status: 'respondida' });
    setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 }, colors: ['#4ade80', '#ffffff', '#D1AB5C'] });
  };

  const displayedPeticiones = peticiones.filter(p => {
    const statusMatch = tab === 'activo' ? p.status !== 'respondida' : p.status === 'respondida';
    if (!statusMatch) return false;
    // Privacy filter
    if (p.privacy === "privada" && p.created_by !== user?.email) return false;
    if (p.privacy === "lideres" && !isAdmin && p.created_by !== user?.email) return false;
    return true;
  });

  const handleAiPrayer = async (p) => {
    setAiGeneratingId(p.id);
    setAiReflection(null);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un consejero pastoral compasivo de la iglesia Nación de Fe Michigan. Analiza esta petición de oración y genera una reflexión bíblica breve y personalizada de aliento.

Petición: "${p.texto}"
Categoría: ${p.categoria}

IMPORTANTE: Usa "Padre" en vez de "Dios". Usa "Las Escrituras del Padre" en vez de "Palabra de Dios".

Genera:
1. Un versículo bíblico de aliento relevante (cita completa)
2. Una reflexión pastoral breve (2-3 oraciones máximo) conectando el versículo con la situación
3. Una oración corta de intercesión personalizada (2 oraciones)`,
        response_json_schema: {
          type: "object",
          properties: {
            versiculo: { type: "string" },
            reflexion: { type: "string" },
            oracion: { type: "string" }
          },
          required: ["versiculo", "reflexion", "oracion"]
        }
      });
      setAiReflection({ ...result, peticionId: p.id, peticionUser: p.created_by, peticionTexto: p.texto });
    } catch(e) {
      alert("Error generando reflexión. Intenta de nuevo.");
    }
    setAiGeneratingId(null);
  };

  const handleSendAiReflection = async () => {
    if (!aiReflection || !aiReflection.peticionUser) return;
    try {
      const message = `📖 ${aiReflection.versiculo}\n\n${aiReflection.reflexion}\n\n🙏 ${aiReflection.oracion}`;
      await base44.entities.Notificacion.create({
        title: "Reflexión Pastoral para ti",
        message: message,
        type: "sistema",
        date: new Date().toISOString(),
        read: false,
        user_email: aiReflection.peticionUser
      });
      alert("Reflexión bíblica enviada exitosamente al usuario.");
      setAiReflection(null);
    } catch(e) {
      alert("Error enviando la reflexión.");
    }
  };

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
        <MobileHeader title="Muro de Oración" />
        <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
          <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
            <BackButton />
          </div>
          <EditableHeader 
            pageId="sistema-oracion"
            icon={Flame}
            defaultTag="MINISTERIO DE INTERCESIÓN"
            defaultTitle="Muro de Oración"
            defaultSubtitle="No estás solo en tus batallas. Somos una familia que clama, intercede y cree en el poder milagroso de la oración unida."
            defaultImage="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1800&q=85"
          />
        </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1300px] mx-auto relative z-20">
        <MinistryDailyQuest
          ministryId="oracion"
          questTitle="Intercesor del Día"
          questDescription="Ora por 3 peticiones en el muro de oración"
          xpReward={30}
        />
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
                
                <div className="flex gap-3">
                  <label className="flex-1 flex items-center gap-3 cursor-pointer bg-white/5 p-4 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                    <input type="checkbox" checked={form.anonimo} onChange={e => setForm({...form, anonimo: e.target.checked})} className="w-5 h-5 accent-ndfm-gold rounded cursor-pointer" />
                    <span className="font-sans font-bold text-[13px] text-white/80">Anónimo</span>
                  </label>
                  <select value={form.privacy || "publica"} onChange={e => setForm({...form, privacy: e.target.value})} className="flex-1 px-4 py-4 font-sans text-[13px] text-white bg-white/5 border border-white/5 rounded-xl focus:outline-none focus:border-ndfm-gold">
                    <option value="publica" className="bg-ndfm-dark">🌍 Pública</option>
                    <option value="lideres" className="bg-ndfm-dark">🔒 Solo Líderes</option>
                    <option value="privada" className="bg-ndfm-dark">🤫 Privada (solo yo)</option>
                  </select>
                </div>
                
                <button onClick={handleSubmit} disabled={sending || !form.texto} className="flex items-center justify-center gap-3 bg-gradient-to-r from-ndfm-gold to-ndfm-gold-light text-ndfm-dark font-sans font-black text-[15px] uppercase tracking-wider px-8 py-4 w-full rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:hover:scale-100 mt-4 group">
                  {sent ? "¡Elevada al Padre!" : sending ? "Enviando..." : <><Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Enviar Petición</>}
                </button>
              </div>
            </motion.div>

            {/* Real-Time Prayer Widget */}
            <RealTimePrayerWidget />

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
                        {p.privacy && p.privacy !== "publica" && <span className="font-sans text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/40 border border-white/10">{p.privacy === "lideres" ? "🔒 Líderes" : "🤫 Privada"}</span>}
                        {p.assigned_intercessor && <span className="font-sans text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/20">🙏 Intercesor asignado</span>}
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
                          onClick={() => handleAiPrayer(p)}
                          disabled={aiGeneratingId === p.id}
                          className="flex items-center justify-center gap-1 w-[72px] py-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500 hover:text-white transition-colors font-sans text-[9px] uppercase font-bold text-center leading-tight"
                          title="Generar Reflexión con IA"
                        >
                          {aiGeneratingId === p.id ? <Loader2 size={12} className="animate-spin"/> : <><Wand2 size={12}/> IA</>}
                        </button>
                        <button 
                          onClick={() => handleAnswered(p)}
                          className="flex items-center justify-center gap-1 w-[72px] py-2 rounded-xl bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-white transition-colors font-sans text-[9px] uppercase font-bold text-center leading-tight"
                          title="Marcar como Respondida"
                        >
                          <CheckCircle2 size={12}/> Milagro
                        </button>
                        <input
                          placeholder="Intercesor"
                          className="w-[72px] px-1.5 py-1.5 rounded-xl bg-black/30 border border-white/10 text-white font-sans text-[8px] outline-none focus:border-ndfm-gold text-center"
                          defaultValue={p.assigned_intercessor || ""}
                          onBlur={async (e) => {
                            if (e.target.value !== (p.assigned_intercessor || "")) {
                              await base44.entities.PeticionOracion.update(p.id, { assigned_intercessor: e.target.value });
                              if (e.target.value) {
                                await base44.entities.Notificacion.create({ title: "Te han asignado una petición de oración", message: `El equipo pastoral te asignó interceder por: "${p.texto.substring(0,60)}..."`, type: "sistema", date: new Date().toISOString(), user_email: e.target.value });
                              }
                            }
                          }}
                        />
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
                  <p className="font-serif text-white/50 text-[18px]">Comparte tu petición y dejemos que el Padre obre.</p>
                </motion.div>
              )}
            </div>
          </div>
          
        </div>
      </div>
      </PullToRefresh>

      {/* AI Reflection Modal */}
      {aiReflection && (
        <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setAiReflection(null)}>
          <div className="bg-ndfm-surface border border-purple-500/30 rounded-3xl p-8 max-w-[500px] w-full shadow-[0_20px_60px_rgba(168,85,247,0.15)]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px] flex items-center gap-2"><Wand2 size={20} className="text-purple-400"/> Reflexión Generada por IA</h3>
              <button onClick={() => setAiReflection(null)} className="text-white/40 hover:text-white">✕</button>
            </div>
            
            <div className="bg-black/30 rounded-2xl p-5 border border-white/5 mb-4">
              <p className="font-sans text-[11px] text-white/40 uppercase tracking-wider mb-2">Petición Original</p>
              <p className="font-serif text-white/70 text-[14px] italic">"{aiReflection.peticionTexto?.substring(0, 100)}..."</p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-2xl p-5">
                <p className="font-sans text-[10px] text-ndfm-gold font-bold uppercase tracking-wider mb-2">📖 Versículo de Aliento</p>
                <p className="font-serif text-white text-[16px] italic leading-relaxed">{aiReflection.versiculo}</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <p className="font-sans text-[10px] text-white/50 font-bold uppercase tracking-wider mb-2">💬 Reflexión Pastoral</p>
                <p className="font-serif text-white/90 text-[15px] leading-relaxed">{aiReflection.reflexion}</p>
              </div>
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-5">
                <p className="font-sans text-[10px] text-purple-300 font-bold uppercase tracking-wider mb-2">🙏 Oración de Intercesión</p>
                <p className="font-serif text-white/80 text-[14px] italic leading-relaxed">{aiReflection.oracion}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => { handleAiPrayer({ id: aiReflection.peticionId, texto: aiReflection.peticionTexto, categoria: 'General', created_by: aiReflection.peticionUser }); }} className="flex-1 py-3 rounded-xl border border-purple-500/30 text-purple-300 font-sans font-bold text-[12px] hover:bg-purple-500/20 transition-colors">
                Regenerar
              </button>
              <button onClick={handleSendAiReflection} className="flex-1 py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] hover:bg-ndfm-gold-light transition-colors shadow-gold flex items-center justify-center gap-2">
                <Send size={14}/> Enviar al Usuario
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}