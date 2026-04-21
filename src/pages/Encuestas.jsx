import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import BackButton from "../components/BackButton";
import EditableHeader from "../components/EditableHeader";
import { ClipboardList, CheckCircle, Clock, Lock, Plus, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import EncuestaCard from "../components/encuestas/EncuestaCard";
import AiFormHelper from "../components/ai/AiFormHelper";
import EncuestaFormModal from "../components/encuestas/EncuestaFormModal";
import { useNavigate } from "react-router-dom";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Encuestas() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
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
  };

  const pendientes = encuestas.filter(e => !respondidas.includes(e.id));
  const completadas = encuestas.filter(e => respondidas.includes(e.id));

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <MobileHeader title="Encuestas" />

      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden shrink-0">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="encuestas"
          icon={ClipboardList}
          defaultTag="ENCUESTAS"
          defaultTitle="Tu Voz Importa"
          defaultSubtitle="Comparte tu experiencia y ayúdanos a crecer como comunidad de fe."
          defaultImage="https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&q=80"
        />
        {isAdmin && (
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <button onClick={() => navigate('/admin/centro?tab=encuestas')}
              className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={16} /> Crear Encuesta
            </button>
          </div>
        )}
      </div>

      <div className="w-full max-w-[800px] mx-auto px-4 md:px-6 pt-8">
        {isAdmin && (
          <div className="mb-4">
            <AiFormHelper context="Encuestas activas de la iglesia. Ayuda a analizar respuestas, sugerir nuevas preguntas y generar reportes." department="Encuestas" buttonLabel="IA: Analizar Encuestas" />
          </div>
        )}
        <MinistryDailyQuest
          ministryId="encuestas"
          questTitle="Tu Opinión Cuenta"
          questDescription="Responde una encuesta activa y comparte tu experiencia"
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
            <h3 className="font-serif font-bold text-white/50 text-[20px] mb-2">Sin encuestas activas</h3>
            <p className="font-sans text-[13px] text-white/30">Vuelve pronto para participar.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {pendientes.length > 0 && (
              <div>
                <h2 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-4 flex items-center gap-2">
                  <Clock size={14} /> Pendientes ({pendientes.length})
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
                  <CheckCircle size={14} /> Completadas ({completadas.length})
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