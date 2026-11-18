import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { BookOpen, UserPlus, MessageCircle, Send, X, Shield, CheckSquare, Target, UserCheck, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import MentorDashboard from "../components/mentoria/MentorDashboard";
import { Link } from "react-router-dom";
import AiChatAssistant from "../components/mentoria/AiChatAssistant";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import AccountGate from '@/components/shared/AccountGate';

export default function Mentoria() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [solicitudes, setSolicitudes] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [form, setForm] = useState({ area: "Crecimiento Espiritual", goals: "", mentor_email: "" });
  const [requesting, setRequesting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Chat states
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [sessions, setSessions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionData, setSessionData] = useState({ date: "", notes: "" });
  const [activeTab, setActiveTab] = useState("chat");

  const areas = ["Crecimiento Espiritual", "Matrimonio", "Finanzas Bíblicas", "Liderazgo", "Jóvenes", "Sanidad y Restauración"];

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const [primaryData, mentorAssignedData, mentorData] = await Promise.all([
        isAdmin
          ? base44.entities.MentoriaSolicitud.list("-created_date", 50)
          : base44.entities.MentoriaSolicitud.filter({ user_email: user.email }, "-created_date", 50),
        isAdmin ? Promise.resolve([]) : base44.entities.MentoriaSolicitud.filter({ mentor_email: user.email }, "-created_date", 50),
        base44.entities.MentorPerfil.list("-created_date", 100)
      ]);
      const byId = new Map([...primaryData, ...mentorAssignedData].map((item) => [item.id, item]));
      setMentors(mentorData);
      setSolicitudes(Array.from(byId.values()));
    } catch(e) {
      toast.error("No se pudieron cargar tus procesos de mentoría.");
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user, isAdmin]);

  const loadChat = async (solicitud) => {
    setActiveChat(solicitud);
    setActiveTab("chat");
    try {
      const [msgs, sess, tasksData] = await Promise.all([
        base44.entities.MensajeChat.filter({ canal: `mentoria_${solicitud.id}` }, "-created_date", 50),
        base44.entities.MentoriaSesion.filter({ solicitud_id: solicitud.id }, "-date", 50),
        base44.entities.MentoriaTarea.filter({ solicitud_id: solicitud.id }, "-created_date", 50)
      ]);
      setMessages(msgs.reverse());
      setSessions(sess);
      setTasks(tasksData);
    } catch(e) {}
  };

  const handleAddTask = async () => {
    if (!newTask.trim() || !activeChat) return;
    try {
      const t = await base44.entities.MentoriaTarea.create({
        solicitud_id: activeChat.id,
        title: newTask,
        completed: false
      });
      setTasks([...tasks, t]);
      setNewTask("");
    } catch(e) {
      toast.error("No se pudo cargar el espacio de mentoría.");
    }
  };

  const toggleTask = async (task) => {
    try {
      const updated = await base44.entities.MentoriaTarea.update(task.id, { completed: !task.completed });
      setTasks(tasks.map(t => t.id === task.id ? updated : t));
    } catch(e) {}
  };

  const handleAddSession = async () => {
    if (!sessionData.date || !activeChat) return;
    try {
      const newSess = await base44.entities.MentoriaSesion.create({
        solicitud_id: activeChat.id,
        date: sessionData.date,
        notes: sessionData.notes
      });
      setSessions([newSess, ...sessions]);
      setSessionData({ date: "", notes: "" });
      setShowSessionForm(false);
    } catch(e) {
      toast.error("Error guardando la sesión.");
    }
  };

  const handleSendMsg = async () => {
    if (!chatInput.trim() || !activeChat) return;
    try {
      const newMsg = await base44.entities.MensajeChat.create({
        canal: `mentoria_${activeChat.id}`,
        user_email: user.email,
        user_name: user.full_name || "Usuario",
        text: chatInput
      });
      setMessages([...messages, newMsg]);
      setChatInput("");
    } catch(e) { toast.error("Error enviando mensaje"); }
  };

  const handleAccept = async (id) => {
    try {
      await base44.entities.MentoriaSolicitud.update(id, {
        status: "activa",
        mentor_email: user.email,
        mentor_name: user.full_name
      });
      loadData();
      toast.success("Aceptaste el proceso de mentoría.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo aceptar la solicitud. Intenta de nuevo.");
    }
  };

  if (!user) {
    return (
      <div className="bg-calm-bg text-calm-ink min-h-screen text-center py-48">
         <Nav />
         <AccountGate title="Tu proceso de mentoría" message="Inicia sesión para ver tus solicitudes, conversaciones y metas." />
         <Footer />
      </div>
    );
  }

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <Nav />
      <div className="legacy-page-hero relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Mentoría" />
        <EditableHeader 
          pageId="mentoria"
          icon={Users}
          defaultTag="DISCIPULADO"
          defaultTitle="Programa de Mentoría"
          defaultSubtitle="Camina acompañado. Solicita un mentor para guiarte en tu desarrollo espiritual y personal."
          defaultImage="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1600&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="mentoria"
          questTitle="Conexión de Mentoría"
          questDescription="Envía un mensaje de ánimo a tu mentor o aprendiz hoy"
          xpReward={30}
        />
      </div>
      <div className="py-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        {/* Mentor Dashboard for mentors */}
        {user && solicitudes.some(s => s.mentor_email === user.email && s.status === 'activa') && (
          <div className="mb-10">
            <MentorDashboard user={user} solicitudes={solicitudes} onRefresh={loadData} />
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-10" id="mentoria-content">
          
          <div className="space-y-10">
            {!isAdmin && (
              <Link to="/mentoria?area=mentores" className="flex items-center gap-3 bg-calm-paper border border-calm-line rounded-2xl p-5">
                <UserPlus className="text-calm-sage shrink-0" size={20} />
                <span className="font-sans text-[13px] text-calm-muted">¿Buscas un mentor? Elige uno en <strong className="text-calm-sage">Mentores</strong> y propón tu primer encuentro.</span>
              </Link>
            )}

            <div className="space-y-4">
              <h3 className="font-serif font-bold text-calm-ink text-[20px] mb-4 flex items-center gap-2">
                <Shield className="text-calm-sage" size={18} />
                {isAdmin ? "Solicitudes de Miembros (Admin)" : "Mis Procesos de Mentoría"}
              </h3>
              {loading ? (
                 <div className="animate-pulse space-y-4"><div className="h-32 bg-calm-sand/60 rounded-2xl" /></div>
              ) : solicitudes.length === 0 ? (
                <div className="bg-calm-sand/60 border border-calm-line rounded-2xl p-8 text-center">
                  <BookOpen size={32} className="text-calm-muted mx-auto mb-3" />
                  <p className="text-calm-muted text-[14px]">No hay procesos de mentoría activos.</p>
                </div>
              ) : (
                solicitudes.map(s => (
                  <div key={s.id} className="bg-calm-paper border border-calm-line rounded-2xl p-6 group">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="font-sans text-[10px] font-bold text-calm-sage uppercase tracking-wider bg-calm-sage/10 px-3 py-1 rounded-full">{s.area}</span>
                        <h4 className="font-serif font-bold text-calm-ink text-[16px] mt-3">Mentoreado: {s.user_name}</h4>
                      </div>
                      <span className={`font-sans text-[10px] font-bold px-2 py-1 rounded uppercase ${s.status === 'activa' ? 'bg-green-500/20 text-green-700' : 'bg-yellow-500/20 text-yellow-700'}`}>
                        {s.status}
                      </span>
                    </div>
                    <p className="font-sans text-[12px] text-calm-muted mb-4 bg-calm-sand/60 p-3 rounded-lg border border-calm-line italic">"{s.goals}"</p>
                    
                    <div className="flex items-center justify-between border-t border-calm-line pt-4">
                      {s.status === 'activa' ? (
                        <p className="font-sans text-[11px] text-calm-sage font-bold">Mentor: {s.mentor_name}</p>
                      ) : (isAdmin || s.mentor_email === user.email) ? (
                        <button onClick={() => handleAccept(s.id)} className="font-sans text-[11px] font-bold bg-calm-sage text-calm-paper px-4 py-2 rounded-full hover:bg-calm-ink transition-colors">Aceptar como Mentor</button>
                      ) : (
                        <p className="font-sans text-[11px] text-calm-muted">{s.mentor_name ? `Esperando respuesta de ${s.mentor_name}…` : "Esperando asignación..."}</p>
                      )}
                      
                      {s.status === 'activa' && (
                         <button onClick={() => loadChat(s)} className="flex items-center gap-1 font-sans text-[11px] font-bold text-calm-muted hover:text-calm-ink border border-calm-line px-3 py-1.5 rounded-full transition-colors">
                           <MessageCircle size={12}/> Abrir Espacio
                         </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Panel: Chat / Sessions */}
          <div className="bg-calm-paper border border-calm-line rounded-3xl overflow-hidden flex flex-col relative shadow-2xl h-[600px] md:h-[700px] lg:h-auto">
            {activeChat ? (
              <>
                <div className="p-6 border-b border-calm-line bg-calm-sand/60 flex items-center justify-between shrink-0">
                  <div>
                    <h2 className="font-serif font-bold text-calm-ink text-[18px]">Espacio de Mentoría</h2>
                    <p className="font-sans text-[12px] text-calm-sage mt-1">Mentor: {activeChat.mentor_name} | Aprendiz: {activeChat.user_name}</p>
                  </div>
                  <button onClick={() => setActiveChat(null)} className="p-2 bg-calm-sand/60 rounded-full text-calm-muted hover:text-calm-ink hover:bg-calm-sand transition-colors">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="flex border-b border-calm-line shrink-0 bg-black/10">
                  <button onClick={() => setActiveTab('chat')} className={`flex-1 py-3 text-[12px] font-bold font-sans transition-colors ${activeTab === 'chat' ? 'text-calm-sage border-b-2 border-calm-sage' : 'text-calm-muted hover:text-calm-ink'}`}>Chat Privado</button>
                  <button onClick={() => setActiveTab('sessions')} className={`flex-1 py-3 text-[12px] font-bold font-sans transition-colors ${activeTab === 'sessions' ? 'text-calm-sage border-b-2 border-calm-sage' : 'text-calm-muted hover:text-calm-ink'}`}>Sesiones</button>
                  <button onClick={() => setActiveTab('tareas')} className={`flex-1 py-3 text-[12px] font-bold font-sans transition-colors ${activeTab === 'tareas' ? 'text-calm-sage border-b-2 border-calm-sage' : 'text-calm-muted hover:text-calm-ink'}`}>Metas y Tareas</button>
                </div>

                {activeTab === 'chat' ? (
                  <>
                    <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                      {messages.length === 0 ? (
                    <p className="text-calm-muted text-[13px] text-center mt-10">Envía el primer mensaje para comenzar la mentoría.</p>
                  ) : (
                    messages.map(m => {
                      const isMe = m.user_email === user.email;
                      return (
                        <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                           <span className="font-sans text-[10px] text-calm-muted mb-1 px-1">{isMe ? 'Tú' : m.user_name}</span>
                           <div className={`px-4 py-3 rounded-2xl max-w-[85%] font-serif text-[14px] leading-relaxed ${isMe ? 'bg-calm-sage text-calm-paper rounded-br-sm' : 'bg-calm-sand text-calm-ink rounded-bl-sm border border-calm-line'}`}>
                             {m.text}
                           </div>
                        </div>
                      );
                    })
                  )}
                </div>
                
                <div className="p-4 border-t border-calm-line bg-calm-sand/60 shrink-0 space-y-2">
                  <AiChatAssistant
                    solicitud={activeChat}
                    messages={messages}
                    sessions={sessions}
                    userEmail={user.email}
                  />
                  <div className="flex items-center gap-2 bg-calm-bg border border-calm-line rounded-full p-1.5 pl-4 focus-within:border-calm-sage transition-colors">
                    <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMsg()} placeholder="Escribe un mensaje..." className="flex-1 bg-transparent text-[14px] font-serif text-calm-ink focus:outline-none placeholder:text-calm-muted" />
                    <button onClick={handleSendMsg} disabled={!chatInput.trim()} className="w-10 h-10 rounded-full bg-calm-sage flex items-center justify-center text-calm-paper hover:bg-calm-ink disabled:opacity-50 shrink-0 transition-colors">
                      <Send size={16} className="ml-0.5" />
                    </button>
                  </div>
                </div>
                  </>
                ) : activeTab === 'sessions' ? (
                  <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-serif font-bold text-calm-ink">Sesiones de Mentoría</h3>
                      {(isAdmin || user.email === activeChat.mentor_email) && (
                        <button onClick={() => setShowSessionForm(!showSessionForm)} className="bg-calm-sand hover:bg-calm-sand text-calm-ink px-4 py-2 rounded-full font-sans text-[11px] font-bold transition-colors">Registrar Sesión</button>
                      )}
                    </div>

                    {showSessionForm && (
                      <div className="bg-calm-sand/60 p-4 rounded-xl border border-calm-sage/30 mb-6">
                        <input type="date" value={sessionData.date} onChange={e => setSessionData({...sessionData, date: e.target.value})} className="w-full bg-calm-sand/60 border border-calm-line rounded-lg px-3 py-2 text-calm-ink font-sans text-[12px] mb-3 focus:outline-none focus:border-calm-sage" />
                        <textarea value={sessionData.notes} onChange={e => setSessionData({...sessionData, notes: e.target.value})} placeholder="Notas y progreso de la sesión..." rows="3" className="w-full bg-calm-sand/60 border border-calm-line rounded-lg px-3 py-2 text-calm-ink font-sans text-[12px] mb-3 focus:outline-none focus:border-calm-sage resize-none" />
                        <div className="flex justify-end gap-2">
                          <button onClick={() => setShowSessionForm(false)} className="text-calm-muted text-[11px] hover:text-calm-ink px-3 py-2">Cancelar</button>
                          <button onClick={handleAddSession} disabled={!sessionData.date} className="bg-calm-sage text-calm-paper px-4 py-2 rounded-lg font-bold text-[11px]">Guardar</button>
                        </div>
                      </div>
                    )}

                    {sessions.length === 0 ? (
                      <p className="text-calm-muted text-[13px] text-center mt-10">No hay sesiones registradas.</p>
                    ) : (
                      sessions.map(sess => (
                        <div key={sess.id} className="bg-calm-sand/60 border border-calm-line p-4 rounded-xl">
                          <p className="font-sans font-bold text-calm-sage text-[11px] mb-2">{new Date(sess.date).toLocaleDateString()}</p>
                          <p className="font-serif text-[14px] text-calm-ink leading-relaxed">{sess.notes}</p>
                        </div>
                      ))
                    )}
                  </div>
                ) : activeTab === 'tareas' ? (
                  <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                    <div className="flex items-center gap-3 bg-calm-sand/60 p-4 rounded-xl border border-calm-line mb-6">
                      <Target className="text-calm-sage" size={24} />
                      <div>
                        <h4 className="font-serif font-bold text-calm-ink text-[16px]">Seguimiento Espiritual</h4>
                        <p className="font-sans text-[12px] text-calm-muted">Crea y completa las metas para tu crecimiento personal.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mb-6">
                      <input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddTask()} placeholder="Añadir una nueva meta o tarea..." className="flex-1 px-4 py-2.5 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:outline-none focus:border-calm-sage" />
                      <button onClick={handleAddTask} disabled={!newTask.trim()} className="px-5 py-2.5 bg-calm-sage text-calm-paper rounded-xl font-bold font-sans text-[13px] hover:bg-calm-ink disabled:opacity-50">Añadir</button>
                    </div>

                    <div className="space-y-3">
                      {tasks.map(t => (
                        <div key={t.id} onClick={() => toggleTask(t)} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${t.completed ? 'bg-green-500/10 border-green-500/20' : 'bg-calm-sand/60 border-calm-line hover:border-calm-sage/30'}`}>
                           <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 ${t.completed ? 'bg-green-500 border-green-500' : 'border-calm-line'}`}>
                             {t.completed && <CheckSquare size={14} className="text-on-primary" />}
                           </div>
                           <p className={`font-serif text-[15px] flex-1 ${t.completed ? 'text-green-700/70 line-through' : 'text-calm-ink'}`}>{t.title}</p>
                        </div>
                      ))}
                      {tasks.length === 0 && <p className="text-calm-muted text-[13px] text-center py-6">No has definido ninguna meta todavía.</p>}
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center opacity-50">
                <MessageCircle size={64} className="text-calm-muted mb-4" />
                <h3 className="font-serif font-bold text-calm-ink text-[22px] mb-2">Sala de Mentoría</h3>
                <p className="font-sans text-[13px] text-calm-muted">Selecciona un proceso de mentoría activo para conversar en privado con tu mentor o aprendiz.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}