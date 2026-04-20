import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useState, useEffect } from "react";
import { Send, Star, Video, Check, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Testimonios() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [form, setForm] = useState({ nombre: "", categoria: "General", texto: "" });
  const [testimonios, setTestimonios] = useState([]);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const data = await base44.entities.Testimonio.list("-created_date", 100);
      setTestimonios(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async () => {
    if (!form.texto || !form.nombre) return;
    try {
      await base44.entities.Testimonio.create({
        nombre: form.nombre,
        categoria: form.categoria || "General",
        texto: form.texto,
        aprobado: isAdmin // Admins autos-approve
      });
      setForm({ nombre: "", categoria: "General", texto: "" });
      setSent(true);
      setTimeout(() => setSent(false), 6000);
      loadData();
    } catch (e) {
      alert("Error al enviar el testimonio");
    }
  };

  const handleApprove = async (id) => {
    await base44.entities.Testimonio.update(id, { aprobado: true });
    loadData();
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este testimonio?")) return;
    await base44.entities.Testimonio.delete(id);
    loadData();
  };

  const visibleTestimonios = testimonios.filter(t => t.aprobado || isAdmin);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Testimonios" />
        <EditableHeader 
          pageId="testimonios"
          icon={Star}
          defaultTag="TESTIMONIOS"
          defaultTitle="Testimonios"
          defaultSubtitle="Historias reales de lo que el Padre está haciendo en nuestra comunidad."
          defaultImage="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
          <Link to="/testimonios-multimedia" className="inline-flex items-center gap-2 bg-white/5 border border-white/10 hover:border-ndfm-gold text-white px-6 py-3 rounded-full font-sans font-bold text-[13px] transition-all hover:bg-white/10">
            <Video size={16} className="text-ndfm-gold" />
            Ver Testimonios en Video
          </Link>
        </div>
      </div>

      <div className="py-8 px-6 lg:px-20 max-w-[900px] mx-auto">
        <MinistryDailyQuest
          ministryId="testimonios"
          questTitle="Comparte tu Historia"
          questDescription="Escribe un testimonio de lo que el Padre ha hecho en tu vida hoy"
          xpReward={30}
        />
      </div>
      <div className="pb-16 px-6 lg:px-20 max-w-[900px] mx-auto">
        <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 mb-12">
          <h2 className="font-serif font-bold text-white text-[20px] mb-6">Comparte tu testimonio</h2>
          <div className="space-y-4">
            <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
            <textarea value={form.texto} onChange={e => setForm({...form, texto: e.target.value})} placeholder="Cuenta lo que el Padre hizo en tu vida *" rows={4} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
            {sent && <p className="font-sans text-[12px] text-ndfm-gold mt-2 font-bold mb-3">¡Gracias! Tu testimonio ha sido enviado y está pendiente de revisión pastoral para ser publicado.</p>}
            <button onClick={handleSubmit} disabled={!form.texto || !form.nombre || sent} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40">
              <Send size={14} /> {sent ? "Enviado" : "Compartir"}
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {loading ? (
             <div className="text-center py-10"><div className="w-6 h-6 border-2 border-white/20 border-t-ndfm-gold rounded-full animate-spin mx-auto" /></div>
          ) : visibleTestimonios.length === 0 ? (
             <p className="text-center text-white/40 font-serif">Aún no hay testimonios publicados.</p>
          ) : visibleTestimonios.map((t) => (
            <div key={t.id} className={`bg-ndfm-surface border rounded-2xl p-6 relative ${!t.aprobado ? "border-red-500/30 opacity-70" : "border-[rgba(209,171,92,0.12)]"}`}>
              {isAdmin && (
                <div className="absolute top-4 right-4 flex gap-2">
                  {!t.aprobado && (
                    <button onClick={() => handleApprove(t.id)} className="bg-green-500/20 text-green-400 p-2 rounded-full hover:bg-green-500/40 transition-colors" title="Aprobar"><Check size={14}/></button>
                  )}
                  <button onClick={() => handleDelete(t.id)} className="bg-red-500/20 text-red-400 p-2 rounded-full hover:bg-red-500/40 transition-colors" title="Eliminar"><Trash2 size={14}/></button>
                </div>
              )}
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, j) => <Star key={j} size={12} className="text-ndfm-gold fill-ndfm-gold" />)}
              </div>
              <p className="font-serif text-white/80 text-[15px] leading-relaxed mb-3 italic">"{t.texto}"</p>
              <div className="flex items-center gap-3">
                <span className="font-sans font-bold text-ndfm-gold text-[12px]">{t.nombre}</span>
                {!t.aprobado && isAdmin && <span className="font-sans text-[10px] text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full">Pendiente de Aprobación</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}