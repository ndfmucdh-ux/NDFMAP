import { useState, useEffect } from "react";
import { FileText, Clock, CheckCircle, Users, Filter, Search, Plus } from "lucide-react";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import Footer from "../components/Footer";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import FormCard from "../components/forms/FormCard";
import AiFormHelper from "../components/ai/AiFormHelper";
import FormFillModal from "../components/forms/FormFillModal";
import FormSuccessScreen from "../components/forms/FormSuccessScreen";
import { useNavigate } from "react-router-dom";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { useLanguage } from '@/context/LanguageContext';

const CATEGORIES = ["Todos", "Eventos", "Voluntariado", "Membresía", "Grupos", "Oración", "Mentoría", "Ministerios", "General"];
const CAT_IMAGES = {
  Eventos: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700&q=80",
  Voluntariado: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=700&q=80",
  Membresía: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  Grupos: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80",
  Oración: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80",
  Mentoría: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80",
  Ministerios: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80",
  General: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=700&q=80",
};

export default function Formularios() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAdmin = isAdminRole(user);
  const navigate = useNavigate();
  const [forms, setForms] = useState([]);
  const [myResponses, setMyResponses] = useState([]);
  const [activeCat, setActiveCat] = useState("Todos");
  const [search, setSearch] = useState("");
  const [activeForm, setActiveForm] = useState(null);
  const [successForm, setSuccessForm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, [user]);

  const loadData = async () => {
    setLoading(true);
    const all = await base44.entities.Formulario.filter({ status: "activo" }, "-created_date", 100);
    setForms(all);
    if (user) {
      const mine = await base44.entities.FormularioRespuesta.filter({ user_email: user.email }, "-created_date", 200);
      setMyResponses(mine.map(r => r.formulario_id));
    }
    setLoading(false);
  };

  const handleSubmit = async (form, data) => {
    try {
      await base44.entities.FormularioRespuesta.create({
        formulario_id: form.id,
        formulario_title: form.title,
        user_email: user.email,
        user_name: user.full_name || user.email,
        data,
        status: "recibida"
      });
      await base44.entities.Formulario.update(form.id, { responses_count: (form.responses_count || 0) + 1 });
      setActiveForm(null);
      setSuccessForm(form);
      loadData();
    } catch (e) {
      console.error(e);
      toast.error("Error al enviar el formulario. Intenta de nuevo.");
    }
  };

  const filtered = forms.filter(f => {
    const catMatch = activeCat === "Todos" || f.category === activeCat;
    const q = search.toLowerCase();
    const searchMatch = !search || (f.title || "").toLowerCase().includes(q) || (f.description || "").toLowerCase().includes(q);
    return catMatch && searchMatch;
  });

  const pending = filtered.filter(f => !myResponses.includes(f.id));
  const completed = filtered.filter(f => myResponses.includes(f.id));

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <PageHero
        pageId="formularios" icon={FileText} tag="FORMULARIOS" tagEn="FORMS" title="Centro de Formularios" titleEn="Forms Center"
        subtitle="Inscríbete, aplica y conecta con las oportunidades de la iglesia." subtitleEn="Register, apply, and connect with opportunities in our church."
        image="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1600&q=80"
        mobileTitle="Formularios"
      >
        {isAdmin && (
          <div className="relative z-10 mt-6 flex items-center justify-center gap-3">
            <button onClick={() => navigate('/admin/centro?tab=formularios')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:shadow-gold-lg hover:scale-[1.03] active:scale-[0.97] transition-all">
              <Plus size={16} /> Crear Formulario
            </button>
          </div>
        )}
      </PageHero>

      <div className="w-full max-w-[900px] mx-auto px-4 md:px-6 pt-8">
        {isAdmin && (
          <div className="mb-4">
            <AiFormHelper context="Formularios de la iglesia para inscripciones, membresía y voluntariado. Ayuda a optimizar formularios, generar reportes y seguimiento." department="Formularios" buttonLabel="IA: Optimizar Formularios" />
          </div>
        )}
        <MinistryDailyQuest
          ministryId="formularios"
          questTitle="Participa Hoy"
          questTitleEn="Participate Today"
          questDescription="Completa un formulario disponible y conecta con las oportunidades"
          questDescriptionEn="Complete an available form and connect with opportunities"
          xpReward={20}
        />
      </div>
      <div className="flex-1 w-full max-w-[900px] mx-auto px-4 md:px-6 py-8">
        {/* Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCat(cat)}
                className={`px-4 py-2 rounded-full font-sans text-[11px] font-bold transition-all border ${activeCat === cat ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold' : 'bg-white/5 text-white/50 border-white/10 hover:border-ndfm-gold/40'}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-auto min-w-[240px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar formulario..."
              className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-4 py-2.5 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none" />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : forms.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl">
            <FileText size={48} className="text-white/15 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-white/50 text-[20px] mb-2">{lang === 'en' ? 'No forms available' : 'Sin formularios disponibles'}</h3>
            <p className="font-sans text-[13px] text-white/30">{lang === 'en' ? 'Check back soon for new opportunities.' : 'Vuelve pronto para nuevas oportunidades.'}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {pending.length > 0 && (
              <div>
                <h2 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-4 flex items-center gap-2">
                  <Clock size={14} /> {lang === 'en' ? 'Available' : 'Disponibles'} ({pending.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pending.map(f => (
                    <FormCard key={f.id} form={f} completed={false} catImage={CAT_IMAGES[f.category]}
                      onOpen={() => { if (!user) { base44.auth.redirectToLogin(window.location.href); return; } setActiveForm(f); }} />
                  ))}
                </div>
              </div>
            )}
            {completed.length > 0 && (
              <div>
                <h2 className="font-sans text-[11px] font-bold text-green-400 uppercase tracking-[2px] mb-4 flex items-center gap-2">
                  <CheckCircle size={14} /> {lang === 'en' ? 'Submitted' : 'Enviados'} ({completed.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {completed.map(f => (
                    <FormCard key={f.id} form={f} completed={true} catImage={CAT_IMAGES[f.category]} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {activeForm && <FormFillModal form={activeForm} user={user} onClose={() => setActiveForm(null)} onSubmit={handleSubmit} />}
      {successForm && <FormSuccessScreen form={successForm} onClose={() => setSuccessForm(null)} />}

      <Footer />
    </div>
  );
}