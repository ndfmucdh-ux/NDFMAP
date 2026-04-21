import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { Calendar, Plus, ClipboardCheck, Package, Users, ChevronDown, Check, Trash2, Edit2, AlertCircle, Sparkles, Zap } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import AiEventGenerator from "../components/ai/AiEventGenerator";
import FusionEventCreator from "../components/fusion/FusionEventCreator";
import EventTaskPanel from "../components/planificador/EventTaskPanel";
import EventMaterialPanel from "../components/planificador/EventMaterialPanel";
import EventChecklistPanel from "../components/planificador/EventChecklistPanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function PlanificadorEventos({ embedded }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [eventos, setEventos] = useState([]);
  const [selectedEvento, setSelectedEvento] = useState(null);
  const [activeTab, setActiveTab] = useState("tareas");
  const [loading, setLoading] = useState(true);
  const [showAiGen, setShowAiGen] = useState(false);
  const [showFusion, setShowFusion] = useState(false);

  useEffect(() => {
    loadEventos();
  }, []);

  const loadEventos = async () => {
    const evts = await base44.entities.Evento.list("-date", 30);
    setEventos(evts);
    setLoading(false);
  };

  const TABS = [
    { id: "tareas", label: "Tareas", icon: ClipboardCheck },
    { id: "materiales", label: "Materiales", icon: Package },
    { id: "asistencia", label: "Checklist", icon: Users },
  ];

  const planContent = (
    <div className="flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-6 py-8">
      {/* Content rendered below */}
    </div>
  );

  if (embedded) {
    return (
      <div className="w-full">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <h3 className="font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Próximos Eventos</h3>
            {loading ? (
              <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
            ) : eventos.map(evt => (
              <button key={evt.id} onClick={() => setSelectedEvento(evt)}
                className={`w-full text-left rounded-2xl border p-4 transition-all ${selectedEvento?.id === evt.id ? 'bg-ndfm-gold/10 border-ndfm-gold/40' : 'bg-ndfm-surface border-white/8 hover:border-white/15'}`}>
                <h4 className="font-serif font-bold text-white text-[14px] mb-1">{evt.title}</h4>
                <span className="font-sans text-[10px] text-white/30">{evt.date}</span>
              </button>
            ))}
          </div>
          <div className="lg:col-span-2">
            {!selectedEvento ? (
              <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-10 text-center flex flex-col items-center justify-center min-h-[200px]">
                <Calendar size={40} className="text-white/10 mb-3" />
                <p className="font-sans text-[13px] text-white/30">Selecciona un evento</p>
              </div>
            ) : (
              <div className="bg-ndfm-surface border border-white/8 rounded-3xl overflow-hidden">
                <div className="p-5 border-b border-white/8 bg-black/20">
                  <h2 className="font-serif font-bold text-white text-[20px]">{selectedEvento.title}</h2>
                </div>
                <div className="flex border-b border-white/5">
                  {TABS.map(t => {
                    const Icon = t.icon;
                    return (
                      <button key={t.id} onClick={() => setActiveTab(t.id)}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 font-sans text-[12px] font-bold transition-colors ${activeTab === t.id ? 'text-ndfm-gold border-b-2 border-ndfm-gold' : 'text-white/35'}`}>
                        <Icon size={14} /> {t.label}
                      </button>
                    );
                  })}
                </div>
                <div className="p-5">
                  {activeTab === "tareas" && <EventTaskPanel eventoId={selectedEvento.id} isAdmin={isAdmin} />}
                  {activeTab === "materiales" && <EventMaterialPanel eventoId={selectedEvento.id} isAdmin={isAdmin} />}
                  {activeTab === "asistencia" && <EventChecklistPanel eventoId={selectedEvento.id} isAdmin={isAdmin} user={user} />}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <MobileHeader title="Planificador" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden shrink-0">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="planificador" icon={Calendar} defaultTag="LIDERAZGO" defaultTitle="Planificador de Eventos"
          defaultSubtitle="Asigna tareas, gestiona materiales y confirma asistencia para cada evento."
          defaultImage="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80" />
      </div>

      <div className="flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-6 py-8">
        <MinistryDailyQuest
          ministryId="planificador"
          questTitle="Organiza un Evento"
          questDescription="Revisa las tareas o materiales de un próximo evento"
          xpReward={20}
        />
        {isAdmin && (
          <div className="flex gap-3 mt-4">
            <button onClick={() => setShowAiGen(true)} className="flex items-center gap-2 bg-purple-500/15 border border-purple-500/20 text-purple-300 px-5 py-2.5 rounded-full font-sans text-[12px] font-bold hover:bg-purple-500/25 transition-all">
              <Sparkles size={14} /> Generar Evento con IA
            </button>
            <button onClick={() => setShowFusion(true)} className="flex items-center gap-2 bg-ndfm-gold/15 border border-ndfm-gold/20 text-ndfm-gold px-5 py-2.5 rounded-full font-sans text-[12px] font-bold hover:bg-ndfm-gold/25 transition-all">
              <Zap size={14} /> Evento Fusión
            </button>
          </div>
        )}
        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          {/* Events List */}
          <div className="space-y-3">
            <h3 className="font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Próximos Eventos</h3>
            {loading ? (
              <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
            ) : eventos.length === 0 ? (
              <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6 text-center">
                <Calendar size={32} className="text-white/15 mx-auto mb-3" />
                <p className="font-sans text-[12px] text-white/30">No hay eventos próximos</p>
              </div>
            ) : eventos.map(evt => {
              const isSelected = selectedEvento?.id === evt.id;
              return (
                <button key={evt.id} onClick={() => setSelectedEvento(evt)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all ${isSelected ? 'bg-ndfm-gold/10 border-ndfm-gold/40 shadow-lg' : 'bg-ndfm-surface border-white/8 hover:border-white/15'}`}>
                  {evt.image_url && <img src={evt.image_url} alt="" className="w-full h-[80px] object-cover rounded-xl mb-3" />}
                  <h4 className="font-serif font-bold text-white text-[14px] mb-1">{evt.title}</h4>
                  <div className="flex items-center gap-3 font-sans text-[10px] text-white/30">
                    <span className="flex items-center gap-1"><Calendar size={10} /> {evt.date}</span>
                    {evt.time && <span>{evt.time}</span>}
                  </div>
                  {evt.location && <p className="font-sans text-[10px] text-white/20 mt-1">{evt.location}</p>}
                </button>
              );
            })}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-2">
            {!selectedEvento ? (
              <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-10 text-center h-full flex flex-col items-center justify-center">
                <ClipboardCheck size={56} className="text-white/10 mb-4" />
                <h3 className="font-serif font-bold text-white text-[22px] mb-2">Selecciona un evento</h3>
                <p className="font-sans text-[13px] text-white/30">Escoge un evento para gestionar tareas, materiales y confirmaciones.</p>
              </div>
            ) : (
              <div className="bg-ndfm-surface border border-white/8 rounded-3xl overflow-hidden">
                <div className="p-5 border-b border-white/8 bg-black/20">
                  <h2 className="font-serif font-bold text-white text-[20px]">{selectedEvento.title}</h2>
                  <p className="font-sans text-[12px] text-white/40 mt-1">{selectedEvento.date} {selectedEvento.time && `· ${selectedEvento.time}`} {selectedEvento.location && `· ${selectedEvento.location}`}</p>
                </div>

                <div className="flex border-b border-white/5">
                  {TABS.map(t => {
                    const Icon = t.icon;
                    return (
                      <button key={t.id} onClick={() => setActiveTab(t.id)}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 font-sans text-[12px] font-bold transition-colors ${activeTab === t.id ? 'text-ndfm-gold border-b-2 border-ndfm-gold' : 'text-white/35 hover:text-white/60'}`}>
                        <Icon size={14} /> {t.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-5">
                  {activeTab === "tareas" && <EventTaskPanel eventoId={selectedEvento.id} isAdmin={isAdmin} />}
                  {activeTab === "materiales" && <EventMaterialPanel eventoId={selectedEvento.id} isAdmin={isAdmin} />}
                  {activeTab === "asistencia" && <EventChecklistPanel eventoId={selectedEvento.id} isAdmin={isAdmin} user={user} />}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {showAiGen && <AiEventGenerator onEventCreated={loadEventos} onClose={() => setShowAiGen(false)} />}
      {showFusion && <FusionEventCreator onCreated={loadEventos} onClose={() => setShowFusion(false)} />}
      <Footer />
    </div>
  );
}