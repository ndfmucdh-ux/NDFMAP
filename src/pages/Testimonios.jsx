import { useState, useEffect } from "react";
import { Send, Star, Video, Check, Trash2, Sparkles, Quote, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import GlassCard from "../components/shared/GlassCard";
import StatsRow from "../components/shared/StatsRow";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Testimonios() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [form, setForm] = useState({ nombre: "", categoria: "General", texto: "" });
  const [testimonios, setTestimonios] = useState([]);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const loadData = async () => {
    const data = await base44.entities.Testimonio.list("-created_date", 100);
    setTestimonios(data);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async () => {
    if (!form.texto || !form.nombre) return;
    try {
      await base44.entities.Testimonio.create({
        nombre: form.nombre, categoria: form.categoria || "General", texto: form.texto, aprobado: isAdmin
      });
      setForm({ nombre: "", categoria: "General", texto: "" });
      setSent(true);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 }, colors: ['#D1AB5C', '#ffffff', '#4ade80'] });
      setTimeout(() => setSent(false), 6000);
      loadData();
    } catch (e) {
      console.error(e);
      toast.error("Error al enviar tu testimonio. Intenta de nuevo.");
    }
  };

  const handleApprove = async (id) => {
    try {
      await base44.entities.Testimonio.update(id, { aprobado: true });
      loadData();
      toast.success("Testimonio aprobado.");
    } catch (e) { console.error(e); toast.error("No se pudo aprobar. Intenta de nuevo."); }
  };
  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este testimonio?")) return;
    try {
      await base44.entities.Testimonio.delete(id);
      loadData();
      toast.success("Testimonio eliminado.");
    } catch (e) { console.error(e); toast.error("No se pudo eliminar. Intenta de nuevo."); }
  };

  const visibleTestimonios = testimonios.filter(t => t.aprobado || isAdmin);
  const CATS = ["all", "General", "Sanidad", "Provisión", "Familia"];
  const filtered = filter === "all" ? visibleTestimonios : visibleTestimonios.filter(t => t.categoria === filter);

  const stats = [
    { icon: Star, value: visibleTestimonios.length, label: "Testimonios", color: "from-amber-500 to-orange-600" },
    { icon: Sparkles, value: visibleTestimonios.filter(t => t.aprobado).length, label: "Publicados", color: "from-emerald-500 to-teal-600" },
  ];

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <PageHero
        pageId="testimonios" icon={Star} tag="TESTIMONIOS" title="Testimonios"
        subtitle="Historias reales de lo que el Padre está haciendo en nuestra comunidad."
        image="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80"
        mobileTitle="Testimonios"
      >
        <div className="relative z-10 max-w-[680px] mx-auto mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/testimonios-multimedia" className="inline-flex items-center gap-2 bg-white/5 border border-white/10 hover:border-ndfm-gold text-white px-6 py-3 rounded-full font-sans font-bold text-[13px] transition-all hover:bg-white/10 hover:shadow-[0_8px_30px_rgba(209,171,92,0.1)]">
            <Video size={16} className="text-ndfm-gold" /> Ver Testimonios en Video
          </Link>
          <Link to="/muro-de-fe" className="inline-flex items-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/20 hover:border-ndfm-gold text-ndfm-gold px-6 py-3 rounded-full font-sans font-bold text-[13px] transition-all hover:bg-ndfm-gold/20">
            <Quote size={16} /> Muro de Fe
          </Link>
        </div>
      </PageHero>

      <div className="py-8 px-6 lg:px-20 max-w-[900px] mx-auto space-y-6">
        <MinistryDailyQuest ministryId="testimonios" questTitle="Comparte tu Historia" questDescription="Escribe un testimonio de lo que el Padre ha hecho en tu vida hoy" xpReward={30} />
        <StatsRow stats={stats} />
      </div>

      <div className="pb-16 px-6 lg:px-20 max-w-[900px] mx-auto">
        {/* Submit Form */}
        <AnimatedSection delay={0.1}>
          <GlassCard glow className="p-8 mb-10 relative">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-ndfm-gold/[0.05] blur-[80px]" />
            <h2 className="font-serif font-bold text-white text-[22px] mb-2 relative z-10">Comparte tu testimonio</h2>
            <p className="font-sans text-[12px] text-white/40 mb-6 relative z-10">Tu historia puede transformar la vida de alguien más.</p>
            <div className="space-y-4 relative z-10">
              <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre *" className="w-full px-5 py-4 font-serif text-[14px] text-white bg-black/30 border border-white/8 rounded-2xl focus:outline-none focus:border-ndfm-gold/50 transition-all placeholder:text-white/20" />
              <textarea value={form.texto} onChange={e => setForm({...form, texto: e.target.value})} placeholder="Cuenta lo que el Padre hizo en tu vida *" rows={4} className="w-full px-5 py-4 font-serif text-[14px] text-white bg-black/30 border border-white/8 rounded-2xl focus:outline-none focus:border-ndfm-gold/50 transition-all resize-none placeholder:text-white/20" />
              <AnimatePresence>
                {sent && (
                  <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="font-sans text-[12px] text-emerald-400 font-bold flex items-center gap-2">
                    <Check size={14} /> ¡Gracias! Tu testimonio fue enviado y está pendiente de revisión pastoral.
                  </motion.p>
                )}
              </AnimatePresence>
              <button onClick={handleSubmit} disabled={!form.texto || !form.nombre || sent} className="flex items-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3.5 rounded-full shadow-gold hover:shadow-gold-lg hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-40">
                <Send size={14} /> {sent ? "Enviado ✓" : "Compartir Testimonio"}
              </button>
            </div>
          </GlassCard>
        </AnimatedSection>

        {/* Filter pills */}
        <div className="flex gap-2 flex-wrap mb-6">
          {CATS.map(c => (
            <button key={c} onClick={() => setFilter(c)} className={`px-4 py-2 rounded-full font-sans text-[11px] font-bold border transition-all ${filter === c ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold' : 'bg-white/[0.03] text-white/50 border-white/8 hover:border-ndfm-gold/30'}`}>
              {c === "all" ? "Todos" : c}
            </button>
          ))}
        </div>

        {/* Testimonios Grid */}
        <div className="space-y-5">
          {loading ? (
            <div className="text-center py-10"><div className="w-6 h-6 border-2 border-white/20 border-t-ndfm-gold rounded-full animate-spin mx-auto" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-3xl">
              <Star size={48} className="text-white/10 mx-auto mb-4" />
              <p className="font-serif text-white/40">Aún no hay testimonios publicados.</p>
            </div>
          ) : filtered.map((t, i) => (
            <AnimatedSection key={t.id} delay={i * 0.06}>
              <GlassCard className={`p-6 group ${!t.aprobado ? "border-red-500/20 opacity-70" : ""}`}>
                {isAdmin && (
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    {!t.aprobado && <button onClick={() => handleApprove(t.id)} className="bg-green-500/20 text-green-400 p-2 rounded-full hover:bg-green-500/40 transition-colors"><Check size={14}/></button>}
                    <button onClick={() => handleDelete(t.id)} className="bg-red-500/20 text-red-400 p-2 rounded-full hover:bg-red-500/40 transition-colors"><Trash2 size={14}/></button>
                  </div>
                )}
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, j) => <Star key={j} size={11} className="text-ndfm-gold fill-ndfm-gold" />)}
                </div>
                <div className="relative pl-5 border-l-2 border-ndfm-gold/20">
                  <Quote size={14} className="absolute -left-[9px] -top-0.5 text-ndfm-gold/40 bg-ndfm-dark" />
                  <p className="font-serif text-white/80 text-[15px] leading-relaxed italic">{t.texto}</p>
                </div>
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/5">
                  <div className="w-8 h-8 rounded-full bg-ndfm-gold/15 flex items-center justify-center border border-ndfm-gold/20">
                    <span className="font-sans font-bold text-ndfm-gold text-[11px]">{(t.nombre || "A")[0].toUpperCase()}</span>
                  </div>
                  <span className="font-sans font-bold text-white/70 text-[13px]">{t.nombre}</span>
                  {t.categoria && t.categoria !== "General" && <span className="font-sans text-[9px] font-bold text-ndfm-gold/60 bg-ndfm-gold/10 px-2 py-0.5 rounded-full">{t.categoria}</span>}
                  {!t.aprobado && isAdmin && <span className="font-sans text-[9px] text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full ml-auto">Pendiente</span>}
                </div>
              </GlassCard>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </div>
  );
}