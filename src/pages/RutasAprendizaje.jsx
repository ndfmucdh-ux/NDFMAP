import React, { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import ConnectHero from "@/components/conectar/ConnectHero";
import { BookOpen, Video, Target, CheckCircle, ChevronRight, Lock, Map, PlayCircle, Plus, Edit, Upload, Trash2, GripVertical, X, Save } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import { generateCertificate } from "@/utils/pdf";
import RutaCard from "@/components/rutas/RutaCard";
import ClaseTile from "@/components/discipulado/ClaseTile";
import AdminAddButton from "@/components/shared/AdminAddButton";

export default function RutasAprendizaje() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [rutas, setRutas] = useState([]);
  const [progresos, setProgresos] = useState([]);
  const [loading, setLoading] = useState(true);

  // View state
  const [activeRuta, setActiveRuta] = useState(null);

  // Admin form
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formRuta, setFormRuta] = useState({ title: "", description: "", image_url: "", steps: [] });
  const [newStep, setNewStep] = useState({ title: "", type: "reading", description: "", url: "", points: 10, bible_verse: "", bg_image: "" });

  const LEVEL_NAMES = ["Semilla", "Raíz", "Brote", "Árbol", "Fruto"];
  const LEVEL_ICONS = { "Semilla": "🌱", "Raíz": "🌿", "Brote": "🌾", "Árbol": "🌳", "Fruto": "🍇" };

  const loadData = async () => {
    try {
      const dataRutas = await base44.entities.RutaAprendizaje.list("-created_date", 50);
      setRutas(dataRutas);
      
      if (user) {
        const dataProg = await base44.entities.RutaProgreso.filter({ user_email: user.email }, "-created_date", 50);
        setProgresos(dataProg);
      }
    } catch(e) {
      toast.error("No se pudieron cargar las rutas.");
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user]);

  const handleCreateRuta = async () => {
    if (!formRuta.title || formRuta.steps.length === 0) { toast.error("Añade título y al menos un paso."); return; }
    try {
      if (editingId) {
        await base44.entities.RutaAprendizaje.update(editingId, formRuta);
      } else {
        await base44.entities.RutaAprendizaje.create(formRuta);
      }
      setShowAdminForm(false);
      setFormRuta({ title: "", description: "", image_url: "", steps: [] });
      setEditingId(null);
      loadData();
    } catch(e) { toast.error("Error guardando ruta"); }
  };

  const handleEditRuta = (ruta) => {
    setEditingId(ruta.id);
    setFormRuta({
      title: ruta.title || "",
      description: ruta.description || "",
      image_url: ruta.image_url || "",
      steps: ruta.steps || []
    });
    setShowAdminForm(true);
  };

  const handleAddStep = () => {
    if (!newStep.title) return;
    setFormRuta({ ...formRuta, steps: [...formRuta.steps, newStep] });
    setNewStep({ title: "", type: "reading", description: "", url: "", points: 10, bible_verse: "", bg_image: "" });
  };

  const handleEnroll = async (ruta) => {
    if (!user) { toast.error("Inicia sesión para comenzar esta ruta."); return; }
    try {
      const newProg = await base44.entities.RutaProgreso.create({
        user_email: user.email,
        ruta_id: ruta.id,
        completed_steps: []
      });
      setProgresos([...progresos, newProg]);
      setActiveRuta(ruta);
    } catch(e) {
      toast.error("No se pudo comenzar esta ruta.");
    }
  };

  const handleCompleteStep = async (stepIndex, points) => {
    if (!user || !activeRuta) return;
    const progress = progresos.find(p => p.ruta_id === activeRuta.id);
    if (!progress) return;

    if (progress.completed_steps.includes(stepIndex)) return;

    try {
      const newCompleted = [...progress.completed_steps, stepIndex];
      const updatedProg = await base44.entities.RutaProgreso.update(progress.id, { completed_steps: newCompleted });
      setProgresos(prev => prev.map(p => p.id === progress.id ? updatedProg : p));
      
      await base44.auth.updateMe({ points: (user.points || 0) + points });
      toast.success(`¡Paso completado! +${points} Puntos de Fe`);
    } catch(e) {
      toast.error("No se pudo completar el paso.");
    }
  };

  const getIconForType = (type) => {
    switch (type) {
      case 'sermon': return <Video size={18} />;
      case 'reading': return <BookOpen size={18} />;
      case 'task': return <Target size={18} />;
      case 'casa_clase': return <span className="text-[16px]">🏠</span>;
      case 'devocional': return <span className="text-[16px]">📖</span>;
      case 'voluntariado': return <span className="text-[16px]">🤝</span>;
      default: return <BookOpen size={18} />;
    }
  };

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <Nav />
      <ConnectHero mono pageId="rutas-aprendizaje" back="/crecer" backLabel="Crecer" tag="Rutas de aprendizaje"
        title="Camino del Discipulado"
        subtitle="Crece paso a paso, a tu ritmo."
        image="https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=1600&q=80" />

      <div className="py-4 px-4 lg:px-20 max-w-[1200px] mx-auto">
        {!activeRuta && (
          <div className="mb-3 flex items-center gap-2">
            <h2 className="metal-title min-w-0 flex-1 font-body text-[11px] font-semibold uppercase tracking-[0.2em]">Rutas de aprendizaje</h2>
            {isAdmin && <AdminAddButton label="Crear ruta" actions={[{ label: "Crear ruta", onClick: () => setShowAdminForm(true) }]} />}
          </div>
        )}

        {!activeRuta ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {loading ? (
              <div className="col-span-full flex justify-center py-20"><div className="w-8 h-8 border-4 border-calm-sage border-t-transparent rounded-full animate-spin" /></div>
            ) : rutas.length === 0 ? (
              <div className="col-span-full text-center py-20 bg-calm-paper rounded-2xl border border-calm-line">
                 <Map size={48} className="text-calm-sage mx-auto mb-4" />
                 <p className="font-body text-lg text-calm-muted">Aún no hay rutas de aprendizaje publicadas.</p>
              </div>
            ) : rutas.map(ruta => {
              const myProg = progresos.find(p => p.ruta_id === ruta.id);

              return (
                <ClaseTile key={ruta.id} isAdmin={isAdmin} noun="ruta" onEdit={() => handleEditRuta(ruta)}>
                  <RutaCard ruta={ruta} progress={myProg}
                    onOpen={() => (myProg ? setActiveRuta(ruta) : handleEnroll(ruta))}
                    onCertificate={() => { try { generateCertificate(user.full_name, ruta.title); } catch (err) { toast.error("Error descargando certificado"); } }} />
                </ClaseTile>
              );
            })}
          </div>
        ) : (
          <div className="max-w-[800px] mx-auto animate-fade-up">
            <button onClick={() => setActiveRuta(null)} className="flex min-h-11 items-center gap-2 text-calm-sage hover:text-calm-ink font-body text-sm mb-8 transition-colors">
               ← Volver al catálogo de rutas
            </button>

            <div className="bg-calm-paper rounded-[2.5rem] p-8 md:p-12 border border-calm-line shadow-lg mb-12 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-64 h-64 bg-calm-sage/5 rounded-full blur-3xl" />
              <div className="relative z-10">
                <span className="font-sans text-[10px] font-bold text-calm-sage uppercase tracking-[3px] bg-calm-sage/10 px-4 py-1.5 rounded-full mb-4 inline-block">RUTA ACTIVA</span>
                <h2 className="font-serif font-black text-calm-ink text-[36px] md:text-[44px] mb-4 leading-tight">{activeRuta.title}</h2>
                <p className="font-serif text-calm-muted text-[18px] leading-relaxed max-w-[600px] mb-8">{activeRuta.description}</p>
                
                {(() => {
                  const myProg = progresos.find(p => p.ruta_id === activeRuta.id);
                  const percent = myProg ? (myProg.completed_steps.length / activeRuta.steps.length) * 100 : 0;
                  return (
                    <div className="bg-calm-sand/60 rounded-2xl p-6 border border-calm-line">
                      <div className="flex justify-between items-end mb-3">
                         <span className="font-sans font-bold text-[13px] text-calm-ink">Tu Progreso</span>
                         <span className="font-serif font-black text-calm-sage text-[24px] leading-none">{Math.round(percent)}%</span>
                      </div>
                      <div className="relative h-3 bg-calm-sand rounded-full overflow-hidden">
                        <div className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-calm-sage/50 to-calm-sage rounded-full transition-all duration-1000" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-7 md:before:ml-[2.25rem] before:-translate-x-px md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-calm-sage before:via-calm-sage/30 before:to-transparent">
              {activeRuta.steps.map((step, index) => {
                const myProg = progresos.find(p => p.ruta_id === activeRuta.id);
                const isCompleted = myProg?.completed_steps.includes(index);
                const isLocked = index > 0 && !myProg?.completed_steps.includes(index - 1);
                
                return (
                  <div key={index} className="relative flex items-start gap-6">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 z-10 shadow-lg border-4 border-calm-bg transition-colors duration-500 ${isCompleted ? 'bg-green-500 text-on-primary' : isLocked ? 'bg-calm-sand text-calm-muted' : 'bg-calm-sage text-calm-paper'}`}>
                       {isCompleted ? <CheckCircle size={20} /> : isLocked ? <Lock size={20} /> : getIconForType(step.type)}
                    </div>
                    
                    <div className={`flex-1 bg-calm-paper border ${isCompleted ? 'border-green-500/30 shadow-[0_8px_24px_rgba(34,197,94,0.08)]' : isLocked ? 'border-calm-line opacity-60' : 'border-calm-sage/40 shadow-[0_10px_30px_rgba(209,171,92,0.1)]'} rounded-3xl p-6 md:p-8 transition-all hover:translate-y-[-2px]`}>
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                        <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-calm-sage">Paso {index + 1}</span>
                        <span className="font-sans text-[10px] font-bold bg-calm-sand/60 px-3 py-1 rounded-full text-calm-muted flex items-center gap-1">
                          +{step.points || 10} Pts
                        </span>
                      </div>
                      
                      <h4 className="font-serif font-bold text-calm-ink text-[20px] mb-3">{step.title}</h4>
                      {step.bible_verse && (
                        <div className="bg-calm-sage/5 border border-calm-sage/20 rounded-xl p-4 mb-4">
                          <p className="font-serif text-[14px] text-calm-sage italic leading-relaxed">📖 {step.bible_verse}</p>
                        </div>
                      )}
                      <p className="font-sans text-[14px] text-calm-muted mb-6 leading-relaxed">{step.description}</p>
                      
                      {step.url && !isLocked && (
                        <div className="bg-calm-sand/60 p-4 rounded-2xl border border-calm-line mb-6 flex items-center gap-3">
                          <PlayCircle className="text-calm-sage" size={24} />
                          <a href={step.url} target="_blank" rel="noopener noreferrer" className="font-sans font-bold text-[13px] text-calm-ink hover:text-calm-sage underline transition-colors">
                            Acceder al Material de Estudio
                          </a>
                        </div>
                      )}
                      
                      {!isLocked && !isCompleted && (
                        <button onClick={() => handleCompleteStep(index, step.points || 10)} className="bg-calm-sand/60 hover:bg-green-600 hover:text-on-primary border border-calm-line hover:border-green-600 text-calm-ink font-sans font-bold text-[13px] px-6 py-3 rounded-xl transition-all flex items-center gap-2">
                          <CheckCircle size={16} /> Marcar como completado
                        </button>
                      )}
                      {isCompleted && (
                        <div className="inline-flex items-center gap-2 text-green-700 font-sans font-bold text-[12px] bg-green-500/10 px-4 py-2 rounded-lg">
                          <CheckCircle size={14} /> Completado
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Admin Form Modal */}
      {showAdminForm && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowAdminForm(false)}>
          <div className="bg-calm-paper border border-calm-line rounded-3xl p-8 max-w-[600px] w-full shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-calm-ink text-[22px] mb-6">{editingId ? "Editar" : "Crear"} Ruta de Aprendizaje</h3>
            
            <div className="space-y-4 mb-8 border-b border-calm-line pb-8">
              <input value={formRuta.title} onChange={e => setFormRuta({...formRuta, title: e.target.value})} placeholder="Título de la Ruta" className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-serif focus:border-calm-sage outline-none" />
              <textarea value={formRuta.description} onChange={e => setFormRuta({...formRuta, description: e.target.value})} placeholder="Descripción..." rows={3} className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage resize-none outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-sans text-[10px] text-calm-muted uppercase mb-1">Nivel que desbloquea</label>
                  <NativeSelect value={formRuta.level || "Semilla"} onChange={e => setFormRuta({...formRuta, level: e.target.value, level_order: LEVEL_NAMES.indexOf(e.target.value)})} className="w-full px-3 py-2.5 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px]">
                    {LEVEL_NAMES.map(l => <option key={l} value={l}>{LEVEL_ICONS[l]} {l}</option>)}
                  </NativeSelect>
                </div>
                <div>
                  <label className="block font-sans text-[10px] text-calm-muted uppercase mb-1">Puntos requeridos</label>
                  <input type="number" value={formRuta.points_required || 0} onChange={e => setFormRuta({...formRuta, points_required: parseInt(e.target.value) || 0})} className="w-full px-3 py-2.5 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] outline-none" />
                </div>
              </div>
              <div>
                <label className="block font-sans text-[11px] text-calm-muted uppercase tracking-wider mb-2">Imagen de Portada</label>
                {formRuta.image_url && <img src={formRuta.image_url} className="w-full h-32 object-cover rounded-xl mb-3 border border-calm-line" />}
                <label className="flex items-center justify-center gap-2 w-full bg-calm-sand/60 border border-calm-line rounded-xl py-3 cursor-pointer hover:bg-calm-sand/60 transition-colors">
                  <Upload size={16} className="text-calm-sage" />
                  <span className="font-sans text-[13px] font-bold text-calm-ink">Subir Imagen de Portada</span>
                  <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    try {
                      const { file_url } = await base44.integrations.Core.UploadFile({ file });
                      setFormRuta({...formRuta, image_url: file_url});
                    } catch(err) { toast.error("Error subiendo imagen"); }
                  }} />
                </label>
                <AiImageGenerator onImageGenerated={(url) => setFormRuta({...formRuta, image_url: url})} contextHint="learning path cover image, educational and spiritual" />
              </div>
            </div>

            <h4 className="font-serif font-bold text-calm-sage text-[18px] mb-4">Pasos de la Ruta ({formRuta.steps.length})</h4>
            <div className="space-y-3 mb-8">
              {formRuta.steps.map((s, i) => (
                <div key={i} className="bg-calm-sand/60 p-4 rounded-xl border border-calm-line group/step">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <GripVertical size={14} className="text-calm-muted" />
                      <span className="font-sans font-bold text-[11px] text-calm-sage uppercase">Paso {i+1} — {s.type}</span>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => {
                        const steps = [...formRuta.steps];
                        if (i > 0) { [steps[i-1], steps[i]] = [steps[i], steps[i-1]]; setFormRuta({...formRuta, steps}); }
                      }} className="p-1.5 rounded-lg bg-calm-sand/60 hover:bg-calm-sand text-calm-muted hover:text-calm-ink text-[10px] font-bold">↑</button>
                      <button onClick={() => {
                        const steps = [...formRuta.steps];
                        if (i < steps.length-1) { [steps[i], steps[i+1]] = [steps[i+1], steps[i]]; setFormRuta({...formRuta, steps}); }
                      }} className="p-1.5 rounded-lg bg-calm-sand/60 hover:bg-calm-sand text-calm-muted hover:text-calm-ink text-[10px] font-bold">↓</button>
                      <button onClick={() => {
                        if (!confirm('¿Eliminar este paso?')) return;
                        setFormRuta({...formRuta, steps: formRuta.steps.filter((_, idx) => idx !== i)});
                      }} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/30 text-red-600"><Trash2 size={12}/></button>
                    </div>
                  </div>
                  <input value={s.title} onChange={e => {
                    const steps = [...formRuta.steps]; steps[i] = {...steps[i], title: e.target.value}; setFormRuta({...formRuta, steps});
                  }} className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[13px] mb-2 outline-none focus:border-calm-sage" />
                  <textarea value={s.description} onChange={e => {
                    const steps = [...formRuta.steps]; steps[i] = {...steps[i], description: e.target.value}; setFormRuta({...formRuta, steps});
                  }} rows={2} className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[12px] mb-2 outline-none focus:border-calm-sage resize-none" />
                  <div className="grid grid-cols-3 gap-2">
                    <NativeSelect value={s.type} onChange={e => {
                      const steps = [...formRuta.steps]; steps[i] = {...steps[i], type: e.target.value}; setFormRuta({...formRuta, steps});
                    }} className="px-2 py-1.5 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[11px]">
                      <option value="reading">Lectura</option>
                      <option value="sermon">Video</option>
                      <option value="task">Tarea</option>
                      <option value="casa_clase">Casa de Vida</option>
                      <option value="devocional">Devocional</option>
                      <option value="voluntariado">Voluntariado</option>
                    </NativeSelect>
                    <input type="number" value={s.points} onChange={e => {
                      const steps = [...formRuta.steps]; steps[i] = {...steps[i], points: parseInt(e.target.value)||10}; setFormRuta({...formRuta, steps});
                    }} className="px-2 py-1.5 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[11px] outline-none" placeholder="Pts" />
                    <input value={s.url || ''} onChange={e => {
                      const steps = [...formRuta.steps]; steps[i] = {...steps[i], url: e.target.value}; setFormRuta({...formRuta, steps});
                    }} className="px-2 py-1.5 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[11px] outline-none" placeholder="URL recurso" />
                  </div>
                  <input value={s.bible_verse || ''} onChange={e => {
                    const steps = [...formRuta.steps]; steps[i] = {...steps[i], bible_verse: e.target.value}; setFormRuta({...formRuta, steps});
                  }} className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[11px] outline-none mt-2 focus:border-calm-sage" placeholder="📖 Versículo Bíblico (Ej: Romanos 8:28)" />
                </div>
              ))}
            </div>

            <div className="bg-calm-sand/60 p-5 rounded-2xl border border-calm-line space-y-4 mb-8">
              <h5 className="font-sans font-bold text-[12px] uppercase text-calm-muted">Añadir Nuevo Paso</h5>
              <input value={newStep.title} onChange={e => setNewStep({...newStep, title: e.target.value})} placeholder="Título del paso" className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[13px] outline-none" />
              <div className="grid grid-cols-2 gap-4">
                <NativeSelect value={newStep.type} onChange={e => setNewStep({...newStep, type: e.target.value})} className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[13px]">
                <option value="reading">Lectura Bíblica</option>
                <option value="sermon">Video / Sermón</option>
                <option value="task">Tarea Práctica</option>
                <option value="casa_clase">Clase Casa de Vida</option>
                <option value="devocional">Devocional</option>
                <option value="voluntariado">Servicio Voluntario</option>
                </NativeSelect>
                <input type="number" value={newStep.points} onChange={e => setNewStep({...newStep, points: parseInt(e.target.value)||10})} placeholder="Puntos" className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[13px] outline-none" />
              </div>
              <textarea value={newStep.description} onChange={e => setNewStep({...newStep, description: e.target.value})} placeholder="Instrucciones..." rows={2} className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[13px] outline-none" />
              <input value={newStep.url} onChange={e => setNewStep({...newStep, url: e.target.value})} placeholder="URL del recurso (opcional)" className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[13px] outline-none" />
              <input value={newStep.bible_verse} onChange={e => setNewStep({...newStep, bible_verse: e.target.value})} placeholder="Versículo Bíblico (Ej: Romanos 8:28)" className="w-full px-3 py-2 bg-calm-sand/60 border border-calm-line rounded-lg text-calm-ink font-sans text-[13px] outline-none" />
              <button onClick={handleAddStep} className="w-full bg-calm-sand hover:bg-calm-sand text-calm-ink font-bold text-[12px] py-2 rounded-lg transition-colors">Añadir a la secuencia</button>
            </div>

            <button onClick={handleCreateRuta} className="w-full py-4 bg-calm-sage text-calm-paper font-sans font-bold text-[14px] rounded-xl hover:bg-calm-ink transition-colors">
              Guardar y Publicar Ruta
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}