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
import MentorMatchingPanel from "../components/mentoria/MentorMatchingPanel";
import BookingPanel from "../components/mentoria/BookingPanel";
import AiMentorMatcher from "../components/mentoria/AiMentorMatcher";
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
  const [selectedCategories, setSelectedCategories] = useState([]);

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
        text: chatInput,
        reactions: []
      });
      setMessages([...messages, newMsg]);
      setChatInput("");
    } catch(e) { toast.error("Error enviando mensaje"); }
  };

  const handleAiMatchAccepted = async (matchData) => {
    setRequesting(true);
    try {
      const milestones = (matchData.roadmap || []).map(step => ({
        title: step.title,
        completed: false,
        completed_date: "",
      }));
      await base44.entities.MentoriaSolicitud.create({
        user_name: user.full_name || user.profile_name || "Usuario",
        user_email: user.email,
        area: matchData.suggested_area || form.area,
        goals: form.goals,
        status: "activa",
        mentor_email: matchData.mentor_email,
        mentor_name: matchData.mentor_name,
        milestones,
        progress_percent: 0,
      });
      const me = await base44.auth.me();
      if (me) await base44.auth.updateMe({ points: (me.points || 0) + 50 });
      toast.success("¡Match creado! Tu proceso de mentoría ha comenzado. +50 Puntos de Fe");
      setForm({ area: "Crecimiento Espiritual", goals: "", mentor_email: "" });
      setSelectedCategories([]);
      loadData();
    } catch(e) { toast.error("Error al crear el proceso."); }
    setRequesting(false);
  };

  const handleRequest = async () => {
    if (!form.goals.trim()) return;
    setRequesting(true);
    try {
      await base44.entities.MentoriaSolicitud.create({
        user_name: user.full_name || user.profile_name || "Usuario",
        user_email: user.email,
        area: form.area,
        goals: form.goals,
        status: form.mentor_email ? "pendiente" : "pendiente",
        mentor_email: form.mentor_email || undefined,
        mentor_name: form.mentor_email ? mentors.find(m => m.user_email === form.mentor_email)?.full_name : undefined
      });
      
      // Ganar puntos
      const me = await base44.auth.me();
      if (me) {
        await base44.auth.updateMe({ points: (me.points || 0) + 50 }); // 50 pts por solicitar mentoria
      }

      toast.success("Solicitud de mentoría enviada. ¡+50 Puntos de Fe!");
      setForm({ area: "Crecimiento Espiritual", goals: "" });
      loadData();
    } catch(e) { toast.error("Error al enviar solicitud."); }
    setRequesting(false);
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
      <div className="bg-ndfm-dark min-h-screen text-center py-48">
         <Nav />
         <AccountGate title="Tu proceso de mentoría" message="Inicia sesión para ver tus solicitudes, conversaciones y metas." />
         <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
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

        {/* Booking Panel — full width above grid */}
        <div className="mb-10">
          <BookingPanel user={user} />
        </div>

        <div className="grid lg:grid-cols-2 gap-10" id="mentoria-content">
          
          <div className="space-y-10">
            {!isAdmin && (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 shadow-2xl">
                <h2 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-2"><UserPlus className="text-ndfm-gold"/> Solicitar Mentor</h2>
                <div className="space-y-4">
                  <MentorMatchingPanel
                    mentors={mentors}
                    selectedCategories={selectedCategories}
                    onCategoriesChange={setSelectedCategories}
                    selectedMentor={form.mentor_email}
                    onMentorChange={(email) => setForm({...form, mentor_email: email})}
                  />
                  <div>
                    <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Área Principal de Enfoque</label>
                    <select value={form.area} onChange={e => setForm({...form, area: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold">
                      {areas.map(a => <option key={a} value={a} className="bg-ndfm-dark">{a}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Metas o Necesidades</label>
                    <textarea value={form.goals} onChange={e => setForm({...form, goals: e.target.value})} placeholder="¿Qué esperas lograr con esta mentoría?..." rows={3} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold resize-none" />
                  </div>
                  {/* AI Matching */}
                  <AiMentorMatcher
                    user={user}
                    areas={areas}
                    goals={form.goals}
                    selectedCategories={selectedCategories}
                    onMatchAccepted={handleAiMatchAccepted}
                  />
                  
                  <div className="flex items-center gap-3 my-2">
                    <div className="flex-1 h-px bg-white/8" />
                    <span className="font-sans text-[10px] text-white/25">o solicitud manual</span>
                    <div className="flex-1 h-px bg-white/8" />
                  </div>

                  <button onClick={handleRequest} disabled={requesting || !form.goals} className="w-full py-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                    Enviar Solicitud Manual
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="font-serif font-bold text-white text-[20px] mb-4 flex items-center gap-2">
                <Shield className="text-ndfm-gold" size={18} />
                {isAdmin ? "Solicitudes de Miembros (Admin)" : "Mis Procesos de Mentoría"}
              </h3>
              {loading ? (
                 <div className="animate-pulse space-y-4"><div className="h-32 bg-white/5 rounded-2xl" /></div>
              ) : solicitudes.length === 0 ? (
                <div className="bg-black/20 border border-white/5 rounded-2xl p-8 text-center">
                  <BookOpen size={32} className="text-white/20 mx-auto mb-3" />
                  <p className="text-white/50 text-[14px]">No hay procesos de mentoría activos.</p>
                </div>
              ) : (
                solicitudes.map(s => (
                  <div key={s.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 group">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider bg-ndfm-gold/10 px-3 py-1 rounded-full">{s.area}</span>
                        <h4 className="font-serif font-bold text-white text-[16px] mt-3">Mentoreado: {s.user_name}</h4>
                      </div>
                      <span className={`font-sans text-[10px] font-bold px-2 py-1 rounded uppercase ${s.status === 'activa' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {s.status}
                      </span>
                    </div>
                    <p className="font-sans text-[12px] text-white/60 mb-4 bg-black/20 p-3 rounded-lg border border-white/5 italic">"{s.goals}"</p>
                    
                    <div className="flex items-center justify-between border-t border-white/10 pt-4">
                      {s.status === 'activa' ? (
                        <p className="font-sans text-[11px] text-ndfm-gold font-bold">Mentor: {s.mentor_name}</p>
                      ) : isAdmin ? (
                        <button onClick={() => handleAccept(s.id)} className="font-sans text-[11px] font-bold bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-full hover:bg-ndfm-gold-light transition-colors">Aceptar como Mentor</button>
                      ) : (
                        <p className="font-sans text-[11px] text-white/40">Esperando asignación...</p>
                      )}
                      
                      {s.status === 'activa' && (
                         <button onClick={() => loadChat(s)} className="flex items-center gap-1 font-sans text-[11px] font-bold text-white/50 hover:text-white border border-white/20 px-3 py-1.5 rounded-full transition-colors">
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
          <div className="bg-ndfm-surface border border-white/10 rounded-3xl overflow-hidden flex flex-col relative shadow-2xl h-[600px] md:h-[700px] lg:h-auto">
            {activeChat ? (
              <>
                <div className="p-6 border-b border-white/10 bg-black/20 flex items-center justify-between shrink-0">
                  <div>
                    <h2 className="font-serif font-bold text-white text-[18px]">Espacio de Mentoría</h2>
                    <p className="font-sans text-[12px] text-ndfm-gold mt-1">Mentor: {activeChat.mentor_name} | Aprendiz: {activeChat.user_name}</p>
                  </div>
                  <button onClick={() => setActiveChat(null)} className="p-2 bg-white/5 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="flex border-b border-white/5 shrink-0 bg-black/10">
                  <button onClick={() => setActiveTab('chat')} className={`flex-1 py-3 text-[12px] font-bold font-sans transition-colors ${activeTab === 'chat' ? 'text-ndfm-gold border-b-2 border-ndfm-gold' : 'text-white/40 hover:text-white'}`}>Chat Privado</button>
                  <button onClick={() => setActiveTab('sessions')} className={`flex-1 py-3 text-[12px] font-bold font-sans transition-colors ${activeTab === 'sessions' ? 'text-ndfm-gold border-b-2 border-ndfm-gold' : 'text-white/40 hover:text-white'}`}>Sesiones</button>
                  <button onClick={() => setActiveTab('tareas')} className={`flex-1 py-3 text-[12px] font-bold font-sans transition-colors ${activeTab === 'tareas' ? 'text-ndfm-gold border-b-2 border-ndfm-gold' : 'text-white/40 hover:text-white'}`}>Metas y Tareas</button>
                </div>

                {activeTab === 'chat' ? (
                  <>
                    <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                      {messages.length === 0 ? (
                    <p className="text-white/30 text-[13px] text-center mt-10">Envía el primer mensaje para comenzar la mentoría.</p>
                  ) : (
                    messages.map(m => {
                      const isMe = m.user_email === user.email;
                      return (
                        <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                           <span className="font-sans text-[10px] text-white/30 mb-1 px-1">{isMe ? 'Tú' : m.user_name}</span>
                           <div className={`px-4 py-3 rounded-2xl max-w-[85%] font-serif text-[14px] leading-relaxed ${isMe ? 'bg-ndfm-gold text-ndfm-dark rounded-br-sm' : 'bg-white/10 text-white rounded-bl-sm border border-white/5'}`}>
                             {m.text}
                           </div>
                        </div>
                      );
                    })
                  )}
                </div>
                
                <div className="p-4 border-t border-white/10 bg-black/20 shrink-0 space-y-2">
                  <AiChatAssistant
                    solicitud={activeChat}
                    messages={messages}
                    sessions={sessions}
                    userEmail={user.email}
                  />
                  <div className="flex items-center gap-2 bg-ndfm-dark border border-white/10 rounded-full p-1.5 pl-4 focus-within:border-ndfm-gold transition-colors">
                    <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMsg()} placeholder="Escribe un mensaje..." className="flex-1 bg-transparent text-[14px] font-serif text-white focus:outline-none placeholder:text-white/30" />
                    <button onClick={handleSendMsg} disabled={!chatInput.trim()} className="w-10 h-10 rounded-full bg-ndfm-gold flex items-center justify-center text-ndfm-dark hover:bg-ndfm-gold-light disabled:opacity-50 shrink-0 transition-colors">
                      <Send size={16} className="ml-0.5" />
                    </button>
                  </div>
                </div>
                  </>
                ) : activeTab === 'sessions' ? (
                  <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-serif font-bold text-white">Sesiones de Mentoría</h3>
                      {(isAdmin || user.email === activeChat.mentor_email) && (
                        <button onClick={() => setShowSessionForm(!showSessionForm)} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full font-sans text-[11px] font-bold transition-colors">Registrar Sesión</button>
                      )}
                    </div>

                    {showSessionForm && (
                      <div className="bg-black/30 p-4 rounded-xl border border-ndfm-gold/30 mb-6">
                        <input type="date" value={sessionData.date} onChange={e => setSessionData({...sessionData, date: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-[12px] mb-3 focus:outline-none focus:border-ndfm-gold" />
                        <textarea value={sessionData.notes} onChange={e => setSessionData({...sessionData, notes: e.target.value})} placeholder="Notas y progreso de la sesión..." rows="3" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-[12px] mb-3 focus:outline-none focus:border-ndfm-gold resize-none" />
                        <div className="flex justify-end gap-2">
                          <button onClick={() => setShowSessionForm(false)} className="text-white/50 text-[11px] hover:text-white px-3 py-2">Cancelar</button>
                          <button onClick={handleAddSession} disabled={!sessionData.date} className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-lg font-bold text-[11px]">Guardar</button>
                        </div>
                      </div>
                    )}

                    {sessions.length === 0 ? (
                      <p className="text-white/30 text-[13px] text-center mt-10">No hay sesiones registradas.</p>
                    ) : (
                      sessions.map(sess => (
                        <div key={sess.id} className="bg-white/5 border border-white/10 p-4 rounded-xl">
                          <p className="font-sans font-bold text-ndfm-gold text-[11px] mb-2">{new Date(sess.date).toLocaleDateString()}</p>
                          <p className="font-serif text-[14px] text-white/80 leading-relaxed">{sess.notes}</p>
                        </div>
                      ))
                    )}
                  </div>
                ) : activeTab === 'tareas' ? (
                  <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                    <div className="flex items-center gap-3 bg-black/20 p-4 rounded-xl border border-white/5 mb-6">
                      <Target className="text-ndfm-gold" size={24} />
                      <div>
                        <h4 className="font-serif font-bold text-white text-[16px]">Seguimiento Espiritual</h4>
                        <p className="font-sans text-[12px] text-white/50">Crea y completa las metas para tu crecimiento personal.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mb-6">
                      <input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddTask()} placeholder="Añadir una nueva meta o tarea..." className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                      <button onClick={handleAddTask} disabled={!newTask.trim()} className="px-5 py-2.5 bg-ndfm-gold text-ndfm-dark rounded-xl font-bold font-sans text-[13px] hover:bg-ndfm-gold-light disabled:opacity-50">Añadir</button>
                    </div>

                    <div className="space-y-3">
                      {tasks.map(t => (
                        <div key={t.id} onClick={() => toggleTask(t)} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${t.completed ? 'bg-green-500/10 border-green-500/20' : 'bg-white/5 border-white/10 hover:border-ndfm-gold/30'}`}>
                           <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 ${t.completed ? 'bg-green-500 border-green-500' : 'border-white/20'}`}>
                             {t.completed && <CheckSquare size={14} className="text-white" />}
                           </div>
                           <p className={`font-serif text-[15px] flex-1 ${t.completed ? 'text-green-400/70 line-through' : 'text-white'}`}>{t.title}</p>
                        </div>
                      ))}
                      {tasks.length === 0 && <p className="text-white/30 text-[13px] text-center py-6">No has definido ninguna meta todavía.</p>}
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center opacity-50">
                <MessageCircle size={64} className="text-white/20 mb-4" />
                <h3 className="font-serif font-bold text-white text-[22px] mb-2">Sala de Mentoría</h3>
                <p className="font-sans text-[13px] text-white/50">Selecciona un proceso de mentoría activo para conversar en privado con tu mentor o aprendiz.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}