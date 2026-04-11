import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BookOpen, Plus, X, Trash2, QrCode, ArrowLeft, Wand2, Bell } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { motion, AnimatePresence } from "framer-motion";

export default function Devocionales() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [devocionales, setDevocionales] = useState([]);
  const [selected, setSelected] = useState(null);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", reflexion: "", aplicacion: "", categoria: "General", published: true, image_url: "" });
  const [saving, setSaving] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [suscrito, setSuscrito] = useState(false);
  const [suscribing, setSuscribing] = useState(false);
  
  const CATEGORIES = ["Todos", "General", "Fe", "Esperanza", "Liderazgo", "Matrimonios", "Jóvenes", "Propósito", "Sanidad"];

  useEffect(() => {
    if (user) {
      base44.entities.SuscripcionDevocional.filter({ user_email: user.email }).then(res => {
        if (res && res.length > 0 && res[0].activa) {
          setSuscrito(true);
        }
      }).catch(() => {});
    }
  }, [user]);

  const handleSubscribe = async () => {
    if (!user) {
      alert("Debes iniciar sesión para suscribirte.");
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setSuscribing(true);
    try {
      const existing = await base44.entities.SuscripcionDevocional.filter({ user_email: user.email });
      if (existing && existing.length > 0) {
        await base44.entities.SuscripcionDevocional.update(existing[0].id, { activa: !suscrito });
        setSuscrito(!suscrito);
      } else {
        await base44.entities.SuscripcionDevocional.create({
          user_email: user.email,
          frecuencia: "diaria",
          activa: true
        });
        setSuscrito(true);
      }
      alert(!suscrito ? "¡Te has suscrito exitosamente! Recibirás los nuevos devocionales en tu correo." : "Suscripción cancelada.");
    } catch (e) {
      console.error(e);
      alert("Error al procesar la suscripción.");
    }
    setSuscribing(false);
  };

  const handleExtractFromDocument = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setExtracting(true);
    let successCount = 0;

    for (const file of files) {
      try {
        let fileText = "";
        const isTextFile = file.name.match(/\.(md|markdown|txt|json|csv|html|rtf)$/i);
        
        let file_url = null;
        if (isTextFile) {
          fileText = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve(ev.target.result);
            reader.onerror = (ev) => reject(ev);
            reader.readAsText(file);
          });
        } else {
          const uploadRes = await base44.integrations.Core.UploadFile({ file });
          file_url = uploadRes.file_url;
        }

        let promptText = `Eres un extractor y redactor de devocionales de inteligencia artificial de nivel experto. El usuario ha subido un documento o archivo de datos. 
TU TAREA ES LEER, ANALIZAR Y RENDERIZAR TODO EL CONTENIDO SIN EXCEPCIÓN. 
REGLAS CRÍTICAS:
1. NO RESUMAS la información. Procesa y renderiza el texto COMPLETO en tu respuesta.
2. Si el documento contiene múltiples idiomas, opciones o secciones extensas, DEBES incluirlas TODAS.
3. Preserva y respeta el formato original (Markdown, RTF, HTML), adaptándolo a HTML semántico y limpio dentro del campo 'reflexion'.
4. Extrae la esencia de forma profesional y formula el devocional siguiendo EXACTAMENTE la estructura JSON.
5. Añade "Action Points" a la aplicación práctica.
IMPORTANTE: Genera la respuesta en el idioma principal del archivo original para evitar auto-traducciones indeseadas del navegador.`;
        
        if (fileText) {
          promptText += `\n\nContenido COMPLETO:\n\n${fileText}`;
        }

        const res = await base44.integrations.Core.InvokeLLM({
          prompt: promptText,
          ...(file_url && { file_urls: [file_url] }),
          model: "gpt_5",
          response_json_schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              subtitulo: { type: "string" },
              dia: { type: "string" },
              versiculo: { type: "string" },
              reflexion: { type: "string", description: "Formato HTML rico." },
              aplicacion: { type: "string", description: "HTML rico con 'Action Points'." },
              categoria: { type: "string", description: "Elige entre: General, Fe, Esperanza, Liderazgo, Matrimonios, Jóvenes, Propósito, Sanidad" },
              prompt_imagen: { type: "string" }
            },
            required: ["title", "reflexion", "categoria"]
          }
        });

        if (res && res.title && res.reflexion) {
          let generatedImageUrl = "";
          try {
            if (res.prompt_imagen) {
              const imgRes = await base44.integrations.Core.GenerateImage({ prompt: res.prompt_imagen });
              if (imgRes && imgRes.url) generatedImageUrl = imgRes.url;
            }
          } catch (e) {
            console.error("Error imagen", e);
          }
          
          await base44.entities.Devocional.create({
            title: res.title,
            subtitulo: res.subtitulo || "",
            dia: res.dia || "",
            versiculo: res.versiculo || "",
            reflexion: res.reflexion,
            aplicacion: res.aplicacion || "",
            categoria: res.categoria || "General",
            image_url: generatedImageUrl,
            published: true
          });
          successCount++;
        }
      } catch (err) {
        console.error("Error analizando:", err);
      }
    }
    
    if (successCount > 0) {
      alert(`Se procesaron y publicaron ${successCount} devocionales con éxito.`);
      loadData();
      setShowForm(false);
    } else {
      alert("Hubo un error procesando los archivos.");
    }
    setExtracting(false);
    if (e.target) e.target.value = '';
  };

  const loadData = () => {
    base44.entities.Devocional.filter(isAdmin ? {} : { published: true }, "-created_date", 50).then(data => {
      setDevocionales(data);
      const params = new URLSearchParams(window.location.search);
      const id = params.get('id');
      if (id) {
        const d = data.find(x => x.id === id);
        if (d) setSelected(d);
      }
    }).catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if(!formData.title || !formData.reflexion) return;
    setSaving(true);
    try {
      await base44.entities.Devocional.create(formData);
      setShowForm(false);
      setFormData({ title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", reflexion: "", aplicacion: "", categoria: "General", published: true, image_url: "" });
      loadData();
    } catch(e) {}
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este devocional?")) return;
    await base44.entities.Devocional.delete(id);
    if(selected?.id === id) setSelected(null);
    loadData();
  };

  // Modules for ReactQuill
  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{'list': 'ordered'}, {'list': 'bullet'}],
      ['link'],
      ['clean']
    ],
  };

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      
      {!selected && (
        <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center shrink-0">
          <div className="max-w-[680px] mx-auto">
            <BackButton />
            <div className="mt-8">
              <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">DEVOCIONAL</span>
              <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Reflexiones Diarias</h1>
              <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
              <p className="font-serif text-white/65 text-[17px] leading-relaxed">Conéctate con la palabra y el corazón del Padre en todo momento.</p>
              
              <div className="mt-8 flex justify-center gap-4 flex-wrap">
                <button onClick={handleSubscribe} disabled={suscribing} className={`flex items-center justify-center gap-2 font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all ${suscrito ? 'bg-white/10 text-white/70 hover:bg-white/20 border border-white/20' : 'bg-white text-ndfm-dark hover:bg-white/90 shadow-lg'}`}>
                  <Bell size={16} /> {suscrito ? "Suscrito a Devocionales" : "Suscribirme a Novedades (Email)"}
                </button>
                {isAdmin && (
                  <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                    <Plus size={16} /> Añadir Devocional
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 w-full max-w-[1200px] mx-auto px-6 lg:px-20 ${selected ? "py-24" : "py-16"}`}>
        <AnimatePresence mode="wait">
          {!selected ? (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              
              {/* Category Segregation */}
              <div className="flex flex-wrap gap-2 justify-center mb-10">
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-5 py-2 rounded-full font-sans text-[12px] font-bold transition-all border ${activeCategory === cat ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold' : 'bg-white/5 text-white/60 border-white/10 hover:border-ndfm-gold/50 hover:text-white'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {devocionales.filter(d => activeCategory === "Todos" || (d.categoria || "General") === activeCategory).length === 0 ? (
                <div className="text-center py-20">
                  <BookOpen size={48} className="text-white/20 mx-auto mb-4" />
                  <p className="font-serif text-white/40 text-[18px]">Aún no hay devocionales disponibles.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {devocionales.filter(d => activeCategory === "Todos" || (d.categoria || "General") === activeCategory).map(d => (
                    <motion.div key={d.id} whileHover={{ y: -5 }} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden cursor-pointer group shadow-lg" onClick={() => { setSelected(d); window.scrollTo({top:0, behavior:'smooth'}); }}>
                      {d.image_url && (
                        <div className="h-40 w-full overflow-hidden">
                          <img src={d.image_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        </div>
                      )}
                      <div className="p-6">
                        <span className="block font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">{d.fecha || d.dia || "Diario"}</span>
                        <h3 className="font-serif font-bold text-white text-[18px] mb-2 leading-tight group-hover:text-ndfm-gold transition-colors">{d.title}</h3>
                        <div className="text-white/50 text-[13px] font-serif line-clamp-3 mb-4" dangerouslySetInnerHTML={{ __html: d.reflexion }} />
                        <div className="pt-4 border-t border-white/5">
                          <button className="w-full bg-white/5 hover:bg-ndfm-gold hover:text-ndfm-dark text-white font-sans text-[12px] font-bold py-2.5 rounded-xl transition-all border border-white/10 hover:border-ndfm-gold">
                            Profundizar en la Palabra →
                          </button>
                        </div>
                      </div>
                      {isAdmin && (
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(d.id); }} className="absolute top-3 right-3 bg-red-500/80 hover:bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all z-10">
                          <Trash2 size={12} />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="sheet" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ type: "spring", stiffness: 200, damping: 20 }}>
              <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-white/50 hover:text-ndfm-gold mb-8 font-sans text-[13px] transition-colors">
                <ArrowLeft size={16} /> Volver a la colección
              </button>
              
              {/* BEAUTIFUL SHEET PAPER DESIGN */}
              <div className="bg-[#FAF5EB] text-ndfm-dark rounded-t-3xl rounded-b-md shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden max-w-[800px] mx-auto relative before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1.5 before:bg-ndfm-gold/30">
                {selected.image_url && (
                   <div className="w-full h-[250px] md:h-[350px] relative">
                     <img src={selected.image_url} alt="" className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-gradient-to-t from-[#FAF5EB] to-transparent" />
                   </div>
                )}
                <div className={`px-8 md:px-16 pb-16 relative ${selected.image_url ? '-mt-16' : 'pt-16'}`}>
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <span className="font-sans text-[11px] font-black text-ndfm-gold-deep uppercase tracking-[3px] bg-white/80 backdrop-blur px-3 py-1 rounded-full shadow-sm">
                      {selected.fecha || selected.dia}
                    </span>
                    <button onClick={() => {
                      const url = `${window.location.origin}/devocionales?id=${selected.id}`;
                      setQrData({ url, title: selected.title });
                    }} className="p-2.5 bg-white shadow-md text-ndfm-gold-deep hover:bg-ndfm-gold hover:text-white rounded-full transition-colors">
                      <QrCode size={18} />
                    </button>
                  </div>
                  
                  <h1 className="font-serif font-black text-[32px] md:text-[44px] leading-tight mb-2 text-[#2E2A25]">{selected.title}</h1>
                  {selected.subtitulo && <h2 className="font-serif italic text-[18px] text-[#706B61] mb-6">{selected.subtitulo}</h2>}
                  
                  <div className="w-12 h-1 bg-ndfm-gold mb-8" />

                  {selected.versiculo && (
                    <div className="bg-white border-l-4 border-ndfm-gold p-6 mb-8 shadow-sm rounded-r-xl">
                      <p className="font-sans font-bold text-[12px] text-ndfm-gold-deep mb-2 uppercase tracking-widest">Palabra del Día</p>
                      <p className="font-serif italic text-[17px] text-[#2E2A25] leading-relaxed">{selected.versiculo}</p>
                    </div>
                  )}

                  <div className="prose prose-lg prose-headings:font-serif prose-headings:text-[#2E2A25] prose-p:font-serif prose-p:text-[#4A4641] prose-p:leading-loose prose-a:text-ndfm-gold-deep max-w-none mb-10" dangerouslySetInnerHTML={{ __html: selected.reflexion }} />

                  {selected.aplicacion && (
                    <div className="mt-10 bg-[#F5E0AD]/20 rounded-2xl p-8 border border-[#D1AB5C]/20">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex items-center justify-center">
                          <BookOpen size={16} className="text-ndfm-gold-deep" />
                        </div>
                        <h3 className="font-serif font-bold text-[20px] text-[#2E2A25]">Aplicación Práctica</h3>
                      </div>
                      <p className="font-serif text-[#4A4641] text-[16px] leading-relaxed" dangerouslySetInnerHTML={{ __html: selected.aplicacion }} />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-6 md:p-8 max-w-[800px] w-full shadow-2xl max-h-[95vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[22px]">Crear Devocional Enriquecido</h3>
              <div className="flex items-center gap-3">
                <label className={`flex items-center gap-2 ${extracting ? 'bg-purple-500/50' : 'bg-purple-500'} hover:bg-purple-400 text-white font-sans font-bold text-[12px] px-4 py-2 rounded-full cursor-pointer transition-colors shadow-lg`}>
                  {extracting ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Wand2 size={14} />}
                  {extracting ? "Analizando archivos..." : "Subida Múltiple IA (Bulk)"}
                  <input type="file" multiple accept=".txt,.pdf,.docx,.doc,.md,.markdown,.json,.html,.csv,.rtf" onChange={handleExtractFromDocument} disabled={extracting} className="hidden" />
                </label>
                <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
              </div>
            </div>
            
            <div className="space-y-5">
              {/* Imagen */}
              <div className="bg-black/20 rounded-2xl p-6 border border-white/5 text-center">
                 <label className="block font-sans text-[12px] text-white/50 mb-3">Portada del Devocional (Opcional pero recomendado)</label>
                 <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  setSaving(true);
                  try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({...formData, image_url: file_url});
                  } catch (err) { alert("Error subiendo imagen"); }
                  setSaving(false);
                 }} className="mx-auto block text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
                 {formData.image_url && <img src={formData.image_url} alt="Portada" className="mt-4 h-32 rounded-xl object-cover mx-auto shadow-lg" />}
              </div>

              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título del Devocional *" className="w-full px-4 py-3.5 font-serif text-[18px] font-bold bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.subtitulo} onChange={e => setFormData({...formData, subtitulo: e.target.value})} placeholder="Subtítulo o pensamiento corto" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              
              <div className="grid grid-cols-2 gap-4">
                <input value={formData.dia} onChange={e => setFormData({...formData, dia: e.target.value})} placeholder="Día (ej: Día 1)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                <input type="date" value={formData.fecha} onChange={e => setFormData({...formData, fecha: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              </div>
              
              <textarea value={formData.versiculo} onChange={e => setFormData({...formData, versiculo: e.target.value})} placeholder="Versículo Clave (Ej: Porque de tal manera amó Dios... Juan 3:16)" rows={2} className="w-full px-4 py-3 font-serif italic text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white resize-none" />
              
              <div className="bg-white rounded-xl overflow-hidden text-black mb-4">
                 <div className="bg-slate-100 px-4 py-2 font-sans text-[12px] font-bold text-slate-500 border-b">Reflexión *</div>
                 <ReactQuill theme="snow" value={formData.reflexion} onChange={val => setFormData({...formData, reflexion: val})} modules={quillModules} className="h-[200px] border-none" />
              </div>
              
              <div className="bg-white rounded-xl overflow-hidden text-black mt-12">
                 <div className="bg-slate-100 px-4 py-2 font-sans text-[12px] font-bold text-slate-500 border-b">Aplicación Práctica (Opcional)</div>
                 <ReactQuill theme="snow" value={formData.aplicacion} onChange={val => setFormData({...formData, aplicacion: val})} modules={quillModules} className="h-[120px] border-none" />
              </div>
              
              <div className="pt-10">
                <button onClick={handleSave} disabled={saving || !formData.title || !formData.reflexion} className="w-full py-4 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                  {saving ? "Procesando..." : "Publicar Devocional Interactivo"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-white/50 mb-6">Escanea para compartir el devocional</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <button onClick={() => setQrData(null)} className="w-full bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">
              Cerrar
            </button>
          </div>
        </div>
      )}

      {!selected && <Footer />}
    </div>
  );
}