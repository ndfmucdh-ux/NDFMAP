import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import BackButton from "../components/BackButton";
import { FileText, ClipboardList, Calendar, Heart, Hand, CheckCircle2, Clock, ChevronRight, Inbox } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AccountGate from "../components/shared/AccountGate";
import { useLanguage } from '@/context/LanguageContext';

const FILTERS = [
  { id: 'all', label: 'Todos', labelEn: 'All', icon: Inbox },
  { id: 'forms', label: 'Formularios', labelEn: 'Forms', icon: FileText },
  { id: 'surveys', label: 'Encuestas', labelEn: 'Surveys', icon: ClipboardList },
  { id: 'events', label: 'Eventos', labelEn: 'Events', icon: Calendar },
  { id: 'prayer', label: 'Oración', labelEn: 'Prayer', icon: Heart },
  { id: 'volunteer', label: 'Voluntariado', labelEn: 'Volunteer', icon: Hand },
];

function SubmissionCard({ item, onClick, lang }) {
  const iconMap = {
    form: FileText,
    survey: ClipboardList,
    event: Calendar,
    prayer: Heart,
    volunteer: Hand,
  };
  const colorMap = {
    form: "text-sky-400 bg-sky-500/15 border-sky-500/20",
    survey: "text-violet-400 bg-violet-500/15 border-violet-500/20",
    event: "text-emerald-400 bg-emerald-500/15 border-emerald-500/20",
    prayer: "text-rose-400 bg-rose-500/15 border-rose-500/20",
    volunteer: "text-amber-400 bg-amber-500/15 border-amber-500/20",
  };
  const Icon = iconMap[item.type] || FileText;
  const colors = colorMap[item.type] || colorMap.form;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 hover:border-ndfm-gold/20 hover:bg-white/[0.05] transition-all duration-300 cursor-pointer group"
    >
      <div className="flex items-start gap-4">
        <div className={`w-11 h-11 rounded-xl ${colors} border flex items-center justify-center shrink-0`}>
          <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-sans font-bold text-white text-[14px] mb-1 group-hover:text-ndfm-gold transition-colors truncate">{item.title}</h4>
          <p className="font-sans text-[11px] text-white/40 mb-2">{item.subtitle}</p>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1 font-sans text-[10px] text-white/30">
              <Clock size={10} /> {new Date(item.date).toLocaleDateString(lang === 'en' ? 'en-US' : 'es', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <span className={`flex items-center gap-1 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full ${item.status === "completada" || item.status === "respondida" || item.status === "confirmado" ? "bg-green-500/15 text-green-400" : "bg-amber-500/15 text-amber-400"}`}>
              {item.status === "completada" || item.status === "respondida" || item.status === "confirmado" ? <CheckCircle2 size={9} /> : <Clock size={9} />}
              {item.status}
            </span>
          </div>
        </div>
        <ChevronRight size={16} className="text-white/15 group-hover:text-ndfm-gold/50 transition-colors shrink-0 mt-1" />
      </div>
    </motion.div>
  );
}

export default function MisEnvios() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const results = [];

      // Formularios
      const [forms, surveys, events, prayers, shifts] = await Promise.all([
        base44.entities.FormularioRespuesta.filter({ user_email: user.email }, "-created_date", 100).catch(() => []),
        base44.entities.RespuestaEncuesta.filter({ user_email: user.email }, "-created_date", 100).catch(() => []),
        base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 100).catch(() => []),
        base44.entities.PeticionOracion.filter({ created_by: user.email }, "-created_date", 100).catch(() => []),
        base44.entities.TurnoVoluntario.filter({ voluntario_email: user.email }, "-created_date", 100).catch(() => []),
      ]);

      forms.forEach(f => results.push({
        id: f.id, type: "form", title: f.form_title || "Formulario",
        subtitle: lang === 'en' ? 'Response submitted' : 'Respuesta enviada', date: f.created_date,
        status: "completada", href: "/formularios",
      }));

      surveys.forEach(s => results.push({
        id: s.id, type: "survey", title: s.encuesta_title || "Encuesta",
        subtitle: `${lang === 'en' ? 'Score' : 'Puntuación'}: ${s.score || 'N/A'}`, date: s.created_date,
        status: "completada", href: "/encuestas",
      }));

      events.forEach(e => results.push({
        id: e.id, type: "event", title: e.evento || "Evento",
        subtitle: lang === 'en' ? `${e.personas || 1} people registered` : `${e.personas || 1} persona(s) registradas`, date: e.created_date,
        status: "confirmado", href: "/calendario",
      }));

      prayers.forEach(p => results.push({
        id: p.id, type: "prayer", title: p.categoria || "Petición",
        subtitle: (p.texto || "").slice(0, 60) + "...",
        date: p.created_date, status: p.status || "activa",
        href: "/oracion", extra: { praying: p.praying_count || 0 },
      }));

      shifts.forEach(t => results.push({
        id: t.id, type: "volunteer", title: t.area || "Servicio",
        subtitle: `${t.date} · ${t.time}`, date: t.created_date,
        status: t.status || "pendiente", href: "/voluntarios",
      }));

      results.sort((a, b) => new Date(b.date) - new Date(a.date));
      setSubmissions(results);
      setLoading(false);
    };
    load();
  }, [user, lang]);

  const filtered = useMemo(() => {
    if (filter === "all") return submissions;
    const typeMap = { forms: "form", surveys: "survey", events: "event", prayer: "prayer", volunteer: "volunteer" };
    return submissions.filter(s => s.type === typeMap[filter]);
  }, [submissions, filter]);

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <MobileHeader title="Mis Envíos" />
        <div className="pt-28 pb-16">
          <AccountGate
            title={lang === 'en' ? 'My Submissions' : 'Mis Envíos'}
            message={lang === 'en' ? 'Sign in to view your forms, event registrations, prayer requests, and applications.' : 'Inicia sesión para ver tus formularios, registros de eventos, peticiones y solicitudes.'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Mis Envíos" />

      <div className="hidden lg:block bg-ndfm-deeper pt-24 pb-4 px-6">
        <div className="max-w-[800px] mx-auto"><BackButton fallback="/perfil" /></div>
      </div>

      <div className="max-w-[800px] mx-auto px-4 lg:px-6 py-8 pb-[calc(100px+env(safe-area-inset-bottom))] lg:pb-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif font-black text-white text-[28px] lg:text-[36px] mb-2">{lang === 'en' ? 'My Submissions' : 'Mis Envíos'}</h1>
          <p className="font-sans text-[13px] text-white/40">{lang === 'en' ? 'Everything you have submitted, registered, or requested—in one place.' : 'Todo lo que has enviado, registrado o solicitado — en un solo lugar.'}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-8">
          {[
            { label: lang === 'en' ? 'Forms' : 'Formularios', count: submissions.filter(s => s.type === 'form').length, color: 'text-sky-400' },
            { label: lang === 'en' ? 'Surveys' : 'Encuestas', count: submissions.filter(s => s.type === 'survey').length, color: 'text-violet-400' },
            { label: lang === 'en' ? 'Events' : 'Eventos', count: submissions.filter(s => s.type === 'event').length, color: 'text-emerald-400' },
            { label: lang === 'en' ? 'Prayer' : 'Oración', count: submissions.filter(s => s.type === 'prayer').length, color: 'text-rose-400' },
            { label: lang === 'en' ? 'Volunteer' : 'Voluntariado', count: submissions.filter(s => s.type === 'volunteer').length, color: 'text-amber-400' },
          ].map(s => (
            <div key={s.label} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-center">
              <p className={`font-sans font-black text-[20px] ${s.color}`}>{s.count}</p>
              <p className="font-sans text-[9px] text-white/30 uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {FILTERS.map(f => {
            const Icon = f.icon;
            return (
              <button key={f.id} onClick={() => setFilter(f.id)}
                className={`flex items-center gap-1.5 shrink-0 font-sans text-[12px] font-bold px-4 py-2 rounded-full border transition-all ${filter === f.id ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/[0.03] text-white/50 border-white/[0.08] hover:border-white/20"}`}>
                <Icon size={13} /> {lang === 'en' ? f.labelEn : f.label}
              </button>
            );
          })}
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-ndfm-gold/20 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Inbox size={48} className="text-white/10 mx-auto mb-4" />
            <p className="font-serif text-white/30 text-[16px] mb-2">{lang === 'en' ? 'No submissions in this category' : 'No hay envíos en esta categoría'}</p>
            <p className="font-sans text-white/20 text-[12px]">{lang === 'en' ? 'Your forms, registrations, and requests will appear here.' : 'Tus formularios, registros y solicitudes aparecerán aquí.'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(item => (
              <SubmissionCard key={`${item.type}-${item.id}`} item={item} lang={lang} onClick={() => navigate(item.href)} />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}