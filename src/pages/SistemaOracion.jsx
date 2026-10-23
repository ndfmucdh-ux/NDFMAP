import PageHero from "../components/shared/PageHero";
import NativeSelect from "@/components/ui/NativeSelect";
import { useState, useEffect, useMemo } from "react";
import { Send, Heart, Flame, BookOpen, HandHeart, Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole, isLeaderRole } from "@/lib/roles";
import { toast } from "sonner";
import PullToRefresh from "../components/PullToRefresh";
import RealTimePrayerWidget from "@/components/oracion/RealTimePrayerWidget";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import PrayerRequestCard from "../components/oracion/PrayerRequestCard";
import AiReflectionModal from "../components/oracion/AiReflectionModal";

const CATEGORIAS = ["Sanidad", "Familia", "Trabajo", "Fe", "Finanzas", "Otros"];

export default function SistemaOracion() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const isLeader = isLeaderRole(user);
  const [peticiones, setPeticiones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false, privacy: "publica" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [notifyingId, setNotifyingId] = useState(null);
  const [tab, setTab] = useState("activo");
  const [aiGeneratingId, setAiGeneratingId] = useState(null);
  const [aiReflection, setAiReflection] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    base44.entities.PeticionOracion.list("-created_date", 50).then(setPeticiones).catch(() => setLoadError('No pudimos cargar las peticiones. Vuelve a abrir esta sección para intentarlo nuevamente.')).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!form.texto.trim() || sending) return;
    if (!user && form.privacy !== 'publica') { base44.auth.redirectToLogin(window.location.href); return; }
    setSending(true);
    try {
      const created = await base44.entities.PeticionOracion.create({ ...form, praying_count: 0 });
      setPeticiones(prev => [created, ...prev]);
      if (user) {
        await base44.auth.updateMe({ points: (user.points || 0) + 10 }).catch(() => {});
      }
      setForm({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false, privacy: "publica" });
      setSent(true);
      setTimeout(() => setSent(false), 4000);
    } catch (e) {
      console.error(e);
      toast.error("Error al enviar tu petición. Intenta de nuevo.");
    }
    setSending(false);
  };

  const handlePray = async p => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    try {
      const { data } = await base44.functions.invoke('prayForRequest', { petitionId: p.id });
      setPeticiones(prev => prev.map(item => item.id === p.id ? { ...item, praying_count: data.praying_count, praying_by: [...new Set([...(item.praying_by || []), user.email])] } : item));
      toast.success('Gracias por acompañar esta petición.');
    } catch { toast.error('No pudimos registrar tu oración. Inténtalo nuevamente.'); }
  };

  const handleAnswered = async (p) => {
    try {
      const updated = await base44.entities.PeticionOracion.update(p.id, { status: 'respondida' });
      setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
      toast.success('Petición marcada como respondida.');
    } catch (e) {
      console.error(e);
      toast.error("No se pudo marcar como respondida. Intenta de nuevo.");
    }
  };

  const displayedPeticiones = useMemo(() => peticiones.filter(p => {
    const statusMatch = tab === 'activo' ? p.status !== 'respondida' : p.status === 'respondida';
    const isOwner = !!user?.id && p.created_by_id === user.id;
    if (!statusMatch) return false;
    if (p.privacy === "privada" && !isOwner) return false;
    if (p.privacy === "lideres" && !isLeader && !isOwner) return false;
    return true;
  }), [peticiones, tab, user, isLeader]);

  const handleAiPrayer = async (p) => {
    setAiGeneratingId(p.id);
    setAiReflection(null);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un consejero pastoral compasivo de la iglesia Nación de Fe Michigan. Analiza esta petición de oración y genera una reflexión bíblica breve y personalizada de aliento.\n\nPetición: "${p.texto}"\nCategoría: ${p.categoria}\n\nIMPORTANTE: Usa "Padre" en vez de "El Padre". Usa "Las Escrituras del Padre" en vez de "Palabra del Padre".\n\nGenera:\n1. Un versículo bíblico de aliento relevante (cita completa)\n2. Una reflexión pastoral breve (2-3 oraciones máximo)\n3. Una oración corta de intercesión personalizada (2 oraciones)`,
        response_json_schema: {
          type: "object",
          properties: { versiculo: { type: "string" }, reflexion: { type: "string" }, oracion: { type: "string" } },
          required: ["versiculo", "reflexion", "oracion"]
        }
      });
      setAiReflection({ ...result, peticionId: p.id, peticionUser: p.created_by, peticionTexto: p.texto });
    } catch { toast.error("Error generando reflexión. Intenta de nuevo."); }
    setAiGeneratingId(null);
  };

  const handleSendAiReflection = async () => {
    if (!aiReflection?.peticionUser) return;
    try {
      await base44.entities.Notificacion.create({
        title: "Reflexión Pastoral para ti",
        message: `📖 ${aiReflection.versiculo}\n\n${aiReflection.reflexion}\n\n🙏 ${aiReflection.oracion}`,
        type: "sistema", date: new Date().toISOString(), read: false, user_email: aiReflection.peticionUser
      });
      toast.success("Reflexión bíblica enviada exitosamente.");
      setAiReflection(null);
    } catch { toast.error("Error enviando la reflexión."); }
  };

  const handleNotifyPastoral = async (p) => {
    if (!p.created_by) { toast.error("Esta petición fue creada sin cuenta registrada."); return; }
    setNotifyingId(p.id);
    try {
      await base44.entities.Notificacion.create({
        title: "Estamos orando por ti",
        message: `El equipo pastoral de NDFM está intercediendo por tu petición: "${p.texto.substring(0, 50)}..."`,
        type: "sistema", date: new Date().toISOString(), read: false, user_email: p.created_by
      });
      toast.success("Notificación de oración enviada.");
    } catch { toast.error("Error enviando la notificación."); }
    setNotifyingId(null);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen overflow-hidden">
      <PageHero pageId="sistema-oracion" icon={Flame} tag="MINISTERIO DE INTERCESIÓN" title="Muro de Oración" subtitle="No estás solo en tus batallas. Somos una familia que clama, intercede y cree en el poder milagroso de la oración unida." image="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1800&q=85" mobileTitle="Muro de Oración" />

      <div className="pt-8 px-6 lg:px-20 max-w-[1300px] mx-auto relative z-20">
        <MinistryDailyQuest ministryId="oracion" questTitle="Intercesor del Día" questTitleEn="Intercessor of the Day" questDescription="Ora por 3 peticiones en el muro de oración" questDescriptionEn="Pray for three requests on the prayer wall" xpReward={30} />
      </div>

      <PullToRefresh onRefresh={async () => { const d = await base44.entities.PeticionOracion.list("-created_date", 50); setPeticiones(d); }} className="w-full">
      <div className="pb-24 px-6 lg:px-20 max-w-[1300px] mx-auto -mt-10 relative z-20">
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Left Column: Form */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-[2.5rem] p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-10"><Sparkles size={100} /></div>
              <h2 className="font-serif font-black text-white text-[28px] mb-2 relative z-10">Comparte tu carga</h2>
              <p className="font-sans text-ndfm-gold font-bold text-[12px] tracking-wider uppercase mb-8">Escribe tu petición aquí</p>
              <div className="space-y-5 relative z-10">
                <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre (Opcional)" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold transition-all placeholder:text-white/30" />
                <Select value={form.categoria} onValueChange={val => setForm({...form, categoria: val})}>
                  <SelectTrigger className="w-full px-5 py-7 font-sans text-[14px] text-white bg-black/30 border border-white/10 rounded-2xl shadow-none"><SelectValue placeholder="Categoría" /></SelectTrigger>
                  <SelectContent>{CATEGORIAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
                <textarea value={form.texto} onChange={e => setForm({...form, texto: e.target.value})} placeholder="Detalla tu petición de oración..." rows={4} className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/30 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold transition-all resize-none placeholder:text-white/30" />
                <div className="flex gap-3">
                  <label className="flex-1 flex items-center gap-3 cursor-pointer bg-white/5 p-4 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                    <input type="checkbox" checked={form.anonimo} onChange={e => setForm({...form, anonimo: e.target.checked})} className="w-5 h-5 accent-ndfm-gold rounded cursor-pointer" />
                    <span className="font-sans font-bold text-[13px] text-white/80">Anónimo</span>
                  </label>
                  <NativeSelect value={form.privacy || "publica"} onChange={e => setForm({...form, privacy: e.target.value})} className="flex-1 px-4 py-4 font-sans text-[13px] text-white bg-white/5 border border-white/5 rounded-xl focus:outline-none focus:border-ndfm-gold">
                    <option value="publica" className="bg-ndfm-dark">🌍 Pública</option>
                    <option value="lideres" className="bg-ndfm-dark">🔒 Solo Líderes</option>
                    <option value="privada" className="bg-ndfm-dark">🤫 Privada</option>
                  </NativeSelect>
                </div>
                <button onClick={handleSubmit} disabled={sending || !form.texto} className="flex items-center justify-center gap-3 bg-gradient-to-r from-ndfm-gold to-ndfm-gold-light text-ndfm-dark font-sans font-black text-[15px] uppercase tracking-wider px-8 py-4 w-full rounded-2xl shadow-[0_10px_30px_rgba(209,171,92,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 mt-4 group">
                  {sent ? "¡Elevada al Padre!" : sending ? "Enviando..." : <><Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Enviar Petición</>}
                </button>
              </div>
            </motion.div>
            <RealTimePrayerWidget />
            <div className="grid grid-cols-2 gap-4">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
                className="bg-ndfm-surface border border-white/10 hover:border-ndfm-gold/50 rounded-3xl p-6 text-center cursor-pointer group transition-all" onClick={() => { navigate("/voluntarios"); window.scrollTo(0,0); }}>
                <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform"><HandHeart size={24} className="text-ndfm-gold" /></div>
                <h3 className="font-serif font-bold text-white text-[16px] mb-1">Ser Intercesor</h3>
                <p className="font-sans text-ndfm-gold text-[11px] font-bold uppercase tracking-wider">Únete al equipo →</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
                className="bg-ndfm-surface border border-white/10 hover:border-ndfm-gold/50 rounded-3xl p-6 text-center cursor-pointer group transition-all" onClick={() => { navigate("/devocionales"); window.scrollTo(0,0); }}>
                <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform"><BookOpen size={24} className="text-ndfm-gold" /></div>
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
                <button onClick={() => setTab("respondidas")} className={`font-serif font-black text-[22px] md:text-[28px] transition-colors ${tab === "respondidas" ? "text-ndfm-gold" : "text-white/40 hover:text-white/70"}`}>Testimonios</button>
              </div>
              <span className="bg-ndfm-surface border border-ndfm-gold/30 text-ndfm-gold font-sans font-bold text-[12px] px-4 py-1.5 rounded-full shadow-lg">
                {displayedPeticiones.length} {tab === 'activo' ? 'Clamores' : 'Milagros'}
              </span>
            </div>

            <div className="space-y-5">
              <AnimatePresence>
                {displayedPeticiones.map((p, i) => (
                  <PrayerRequestCard key={p.id} p={p} i={i} user={user} isAdmin={isAdmin} tab={tab} notifyingId={notifyingId} aiGeneratingId={aiGeneratingId}
                    onPray={handlePray} onAnswered={handleAnswered} onNotify={handleNotifyPastoral} onAiPrayer={handleAiPrayer} />
                ))}
              </AnimatePresence>
              {loading && <p role="status" className="py-8 text-calm-muted">Cargando peticiones…</p>}
              {loadError && <p role="alert" className="text-destructive">{loadError}</p>}
              {!loading && !loadError && displayedPeticiones.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-ndfm-surface rounded-[2.5rem] border border-white/5">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6"><Heart size={40} className="text-ndfm-gold/50" /></div>
                  <h3 className="font-serif font-bold text-white text-[24px] mb-2">{tab === 'activo' ? 'Un espacio para acompañarnos' : 'Aún no hay respuestas compartidas'}</h3>
                  <p className="font-serif text-white/50 text-[18px]">Comparte tu petición y dejemos que el Padre obre.</p>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
      </PullToRefresh>

      <AiReflectionModal aiReflection={aiReflection} onClose={() => setAiReflection(null)}
        onRegenerate={() => handleAiPrayer({ id: aiReflection.peticionId, texto: aiReflection.peticionTexto, categoria: 'General', created_by: aiReflection.peticionUser })}
        onSend={handleSendAiReflection} />
    </div>
  );
}