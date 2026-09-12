import { useState, useEffect } from "react";
import { ClipboardList, CheckCircle, Clock, Lock, Plus, Sparkles } from "lucide-react";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import Footer from "../components/Footer";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import EncuestaCard from "../components/encuestas/EncuestaCard";
import AiFormHelper from "../components/ai/AiFormHelper";
import EncuestaFormModal from "../components/encuestas/EncuestaFormModal";
import { useNavigate } from "react-router-dom";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { useLanguage } from '@/context/LanguageContext';

export default function Encuestas() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAdmin = isAdminRole(user);
  const navigate = useNavigate();
  const [encuestas, setEncuestas] = useState([]);
  const [respondidas, setRespondidas] = useState([]);
  const [activeEncuesta, setActiveEncuesta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    const all = await base44.entities.Encuesta.filter({ status: "activa" }, "-created_date", 50);
    setEncuestas(all);
    if (user) {
      const mine = await base44.entities.RespuestaEncuesta.filter({ user_email: user.email }, "-created_date", 200);
      setRespondidas(mine.map(r => r.encuesta_id));
    }
    setLoading(false);
  };

  const handleSubmit = async (encuesta, answers) => {
    try {
      await base44.entities.RespuestaEncuesta.create({
        encuesta_id: encuesta.id,
        encuesta_title: encuesta.title,
        user_email: user.email,
        user_name: user.full_name || user.email,
        answers,
        date: new Date().toISOString()
      });
      await base44.entities.Encuesta.update(encuesta.id, {
        responses_count: (encuesta.responses_count || 0) + 1
      });
      setActiveEncuesta(null);
      loadData();
      toast.success("¡Gracias! Tu respuesta fue registrada.");
    } catch (e) {
      console.error(e);
      toast.error("Error al enviar tu respuesta. Intenta de nuevo.");
    }
  };

  const pendientes = encuestas.filter(e => !respondidas.includes(e.id));
  const completadas = encuestas.filter(e => respondidas.includes(e.id));

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <PageHero
        pageId="encuestas" icon={ClipboardList} tag="ENCUESTAS" tagEn="SURVEYS" title="Tu Voz Importa" titleEn="Your Voice Matters"
        subtitle="Comparte tu experiencia y ayúdanos a crecer como comunidad de fe." subtitleEn="Share your experience and help us grow as a community of faith."
        image="https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&q=80"
        mobileTitle="Encuestas"
      >
        {isAdmin && (
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <button onClick={() => navigate('/admin/centro?tab=encuestas')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:shadow-gold-lg hover:scale-[1.03] active:scale-[0.97] transition-all">
              <Plus size={16} /> Crear Encuesta
            </button>
          </div>
        )}
      </PageHero>

      <div className="w-full max-w-[800px] mx-auto px-4 md:px-6 pt-8">
        {isAdmin && (
          <div className="mb-4">
            <AiFormHelper context="Encuestas activas de la iglesia. Ayuda a analizar respuestas, sugerir nuevas preguntas y generar reportes." department="Encuestas" buttonLabel="IA: Analizar Encuestas" />
          </div>
        )}
        <MinistryDailyQuest
          ministryId="encuestas"
          questTitle="Tu Opinión Cuenta"
          questTitleEn="Your Feedback Matters"
          questDescription="Responde una encuesta activa y comparte tu experiencia"
          questDescriptionEn="Answer an active survey and share your experience"
          xpReward={20}
        />
      </div>
      <div className="flex-1 w-full max-w-[800px] mx-auto px-4 md:px-6 py-10">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : encuestas.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl">
            <ClipboardList size={48} className="text-white/15 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-white/50 text-[20px] mb-2">{lang === 'en' ? 'No active surveys' : 'Sin encuestas activas'}</h3>
            <p className="font-sans text-[13px] text-white/30">{lang === 'en' ? 'Check back soon to participate.' : 'Vuelve pronto para participar.'}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {pendientes.length > 0 && (
              <div>
                <h2 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-4 flex items-center gap-2">
                  <Clock size={14} /> {lang === 'en' ? 'Pending' : 'Pendientes'} ({pendientes.length})
                </h2>
                <div className="space-y-4">
                  {pendientes.map(e => (
                    <EncuestaCard key={e.id} encuesta={e} completed={false}
                      onRespond={() => { if (!user) { base44.auth.redirectToLogin(window.location.href); return; } setActiveEncuesta(e); }} />
                  ))}
                </div>
              </div>
            )}
            {completadas.length > 0 && (
              <div>
                <h2 className="font-sans text-[11px] font-bold text-green-400 uppercase tracking-[2px] mb-4 flex items-center gap-2">
                  <CheckCircle size={14} /> {lang === 'en' ? 'Completed' : 'Completadas'} ({completadas.length})
                </h2>
                <div className="space-y-4">
                  {completadas.map(e => (
                    <EncuestaCard key={e.id} encuesta={e} completed={true} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {activeEncuesta && (
        <EncuestaFormModal encuesta={activeEncuesta} onClose={() => setActiveEncuesta(null)} onSubmit={handleSubmit} />
      )}

      <Footer />
    </div>
  );
}