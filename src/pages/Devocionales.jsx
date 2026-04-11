import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BookOpen, Plus, X, Trash2, QrCode, ArrowLeft, Wand2, Bell, Search, Bookmark, MessageSquare, Heart, Send, User, Play, Pause, Edit, FastForward, CheckCircle, Share } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { motion, AnimatePresence } from "framer-motion";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import AiImageGenerator from "../components/AiImageGenerator";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [favoritos, setFavoritos] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [completed, setCompleted] = useState(false);
  
  const CATEGORIES = ["Todos", "General", "Fe", "Esperanza", "Liderazgo", "Matrimonios", "Jóvenes", "Propósito", "Sanidad"];

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleTTS = () => {
    if (!('speechSynthesis' in window)) return alert("Tu navegador no soporta Text-to-Speech.");
    
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
    } else {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsPlaying(true);
      } else {
        const text = new DOMParser().parseFromString(selected?.reflexion || "", 'text/html').body.textContent || "";
        const utterance = new SpeechSynthesisUtterance((selected?.title || "") + ". " + text);
        utterance.lang = 'es-ES';
        utterance.rate = playbackRate;
        utterance.onend = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  const changePlaybackRate = () => {
    const nextRate = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(nextRate);
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setTimeout(toggleTTS, 100);
    }
  };

  const handleEdit = (d) => {
    setSelected(null);
    setFormData({
      id: d.id,
      title: d.title || "",
      subtitulo: d.subtitulo || "",
      dia: d.dia || "",
      fecha: d.fecha || "",
      versiculo: d.versiculo || "",
      reflexion: d.reflexion || "",
      aplicacion: d.aplicacion || "",
      categoria: d.categoria || "General",
      published: d.published ?? true,
      image_url: d.image_url || ""
    });
    setShowForm(true);
  };

  useEffect(() => {
    if (user) {
      base44.entities.SuscripcionDevocional.filter({ user_email: user.email }).then(res => {
        if (res && res.length > 0 && res[0].activa) {
          setSuscrito(true);
        }
      }).catch(() => {});
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }).then(setFavoritos).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (selected) {
      base44.entities.DevocionalComentario.filter({ devocional_id: selected.id }, "-date", 100).then(setComentarios).catch(() => {});
    }
  }, [selected]);

  const handleToggleFavorito = async () => {
    if (!user) { alert("Inicia sesión para guardar."); return; }
    const existing = favoritos.find(f => f.devocional_id === selected.id);
    if (existing) {
      await base44.entities.DevocionalFavorito.delete(existing.id);
      setFavoritos(favoritos.filter(f => f.id !== existing.id));
    } else {
      const fav = await base44.entities.DevocionalFavorito.create({
        user_email: user.email,
        devocional_id: selected.id,
        devocional_title: selected.title
      });
      setFavoritos([...favoritos, fav]);
    }
  };

  const handlePostComment = async () => {
    if (!user || !newComment.trim()) return;
    setSendingComment(true);
    try {
      const c = await base44.entities.DevocionalComentario.create({
        devocional_id: selected.id,
        user_email: user.email,
        user_name: user.profile_name || user.full_name || "Usuario",
        user_avatar: user.avatar_url || "",
        text: newComment,
        date: new Date().toISOString(),
        likes: 0,
        liked_by: []
      });
      setComentarios([c, ...comentarios]);
      setNewComment("");
    } catch(e) {}
    setSendingComment(false);
  };

  const handleLikeComment = async (com) => {
    if (!user) return;
    const liked = com.liked_by?.includes(user.email);
    const newLikes = liked ? com.likes - 1 : com.likes + 1;
    const newLikedBy = liked ? com.liked_by.filter(e => e !== user.email) : [...(com.liked_by||[]), user.email];
    
    try {
      const updated = await base44.entities.DevocionalComentario.update(com.id, { likes: newLikes, liked_by: newLikedBy });
      setComentarios(comentarios.map(c => c.id === com.id ? updated : c));
    } catch(e) {}
  };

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
      
      if (!suscrito && 'Notification' in window) {
        Notification.requestPermission().then(p => {
          if (p === 'granted') base44.auth.updateMe({ push_enabled: true });
        });
      }
      
      alert(!suscrito ? "¡Te has suscrito exitosamente! Recibirás los nuevos devocionales." : "Suscripción cancelada.");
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
              prompt_imagen: { type: "string", description: "Prompt for a highly detailed, photorealistic real-life photo or high-quality 3D render representing the devotional. NO abstract blurs. Must be visually striking and professional." }
            },
            required: ["title", "reflexion", "categoria", "prompt_imagen"]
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
      if (formData.id) {
        await base44.entities.Devocional.update(formData.id, formData);
      } else {
        await base44.entities.Devocional.create(formData);
      }
      setShowForm(false);
      setFormData({ id: undefined, title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", reflexion: "", aplicacion: "", categoria: "General", published: true, image_url: "" });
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
        <>
        <MobileHeader title="Devocionales" />
        <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden shrink-0">
          <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
            <BackButton />
          </div>
          <EditableHeader 
            pageId="devocionales"
            icon={BookOpen}
            defaultTag="DEVOCIONAL"
            defaultTitle="Reflexiones Diarias"
            defaultSubtitle="Conéctate con la palabra y el corazón del Padre en todo momento."
            defaultImage="https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1600&q=80"
          />
          <div className="relative z-10 max-w-[680px] mx-auto mt-6">
              <div className="flex justify-center gap-4 flex-wrap">
                <button onClick={handleSubscribe} disabled={suscribing} className={`flex items-center justify-center gap-2 font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all ${suscrito ? 'bg-white/10 text-white/70 hover:bg-white/20 border border-white/20' : 'bg-white text-ndfm-dark hover:bg-white/90 shadow-lg'}`}>
                  <Bell size={16} /> {suscrito ? "Suscrito a Devocionales" : "Suscribirme a Novedades (Email/Push)"}
                </button>
                {isAdmin && (
                  <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                    <Plus size={16} /> Añadir Devocional
                  </button>
                )}
              </div>
          </div>
        </div>
        </>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 w-full max-w-[1200px] mx-auto px-6 lg:px-20 ${selected ? "py-24" : "py-16"}`}>
        <AnimatePresence mode="wait">
          {!selected ? (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              
              {/* Filters and Search */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
                <div className="flex flex-wrap gap-2 justify-center">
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
                <div className="relative w-full md:w-auto min-w-[280px]">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar por palabra, título o versículo..." className="w-full bg-white/5 border border-white/10 text-white rounded-full pl-10 pr-4 py-2.5 font-sans text-[13px] focus:outline-none focus:border-ndfm-gold transition-colors" />
                </div>
              </div>

              {devocionales.filter(d => {
                const catMatch = activeCategory === "Todos" || (d.categoria || "General") === activeCategory;
                const searchLower = searchQuery.toLowerCase();
                const searchMatch = !searchQuery || 
                  (d.title || "").toLowerCase().includes(searchLower) ||
                  (d.versiculo || "").toLowerCase().includes(searchLower) ||
                  (d.reflexion || "").toLowerCase().includes(searchLower) ||
                  (d.fecha || d.dia || "").toLowerCase().includes(searchLower);
                return catMatch && searchMatch;
              }).length === 0 ? (
                <div className="text-center py-20">
                  <BookOpen size={48} className="text-white/20 mx-auto mb-4" />
                  <p className="font-serif text-white/40 text-[18px]">Aún no hay devocionales disponibles.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {devocionales.filter(d => {
                    const catMatch = activeCategory === "Todos" || (d.categoria || "General") === activeCategory;
                    const searchLower = searchQuery.toLowerCase();
                    const searchMatch = !searchQuery || 
                      (d.title || "").toLowerCase().includes(searchLower) ||
                      (d.versiculo || "").toLowerCase().includes(searchLower) ||
                      (d.reflexion || "").toLowerCase().includes(searchLower) ||
                      (d.fecha || d.dia || "").toLowerCase().includes(searchLower);
                    return catMatch && searchMatch;
                  }).map(d => (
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
                        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all z-10">
                          <button onClick={(e) => { e.stopPropagation(); handleEdit(d); }} className="bg-white/80 hover:bg-white text-ndfm-dark p-2 rounded-full shadow-lg">
                            <Edit size={12} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); handleDelete(d.id); }} className="bg-red-500/80 hover:bg-red-500 text-white p-2 rounded-full shadow-lg">
                            <Trash2 size={12} />
                          </button>
                        </div>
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
                     <div className="absolute inset-0 bg-gradient-to-t from-[#FAF5EB] via-transparent to-transparent opacity-80" />
                   </div>
                )}
                <div className={`px-8 md:px-16 pb-16 relative ${selected.image_url ? '-mt-16' : 'pt-16'}`}>
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <span className="font-sans text-[11px] font-black text-ndfm-gold-deep uppercase tracking-[3px] bg-white/80 backdrop-blur px-3 py-1 rounded-full shadow-sm">
                      {selected.fecha || selected.dia}
                    </span>
                    <div className="flex items-center gap-2">
                      <button onClick={handleToggleFavorito} className={`p-2.5 shadow-md rounded-full transition-colors ${favoritos.find(f => f.devocional_id === selected.id) ? 'bg-ndfm-gold text-white' : 'bg-white text-ndfm-gold-deep hover:bg-ndfm-gold hover:text-white'}`}>
                        <Bookmark size={18} className={favoritos.find(f => f.devocional_id === selected.id) ? 'fill-white' : ''} />
                      </button>
                      <button onClick={() => {
                        const url = `${window.location.origin}/devocionales?id=${selected.id}`;
                        setQrData({ url, title: selected.title });
                      }} className="p-2.5 bg-white shadow-md text-ndfm-gold-deep hover:bg-ndfm-gold hover:text-white rounded-full transition-colors">
                        <QrCode size={18} />
                      </button>
                    </div>
                  </div>
                  
                  <h1 className="font-serif font-black text-[32px] md:text-[44px] leading-tight mb-2 text-[#2E2A25]">{selected.title}</h1>
                  {selected.subtitulo && <h2 className="font-serif italic text-[18px] text-[#706B61] mb-6">{selected.subtitulo}</h2>}
                  
                  <div className="w-12 h-1 bg-ndfm-gold mb-6" />

                  {/* TTS Audio Controls */}
                  <div className="flex items-center gap-3 mb-8 bg-ndfm-gold/10 border border-ndfm-gold/20 p-3 rounded-full w-fit">
                    <button onClick={toggleTTS} className="w-10 h-10 rounded-full bg-ndfm-gold text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md">
                      {isPlaying ? <Pause size={16} className="fill-current" /> : <Play size={16} className="fill-current ml-1" />}
                    </button>
                    <div className="flex flex-col">
                      <span className="font-sans font-bold text-[11px] text-ndfm-gold-deep uppercase tracking-wider leading-none">Audio Devocional</span>
                      <span className="font-sans text-[10px] text-[#706B61] leading-none mt-1">Escucha la reflexión</span>
                    </div>
                    <div className="w-px h-6 bg-ndfm-gold/30 mx-2" />
                    <button onClick={changePlaybackRate} className="text-ndfm-gold-deep font-sans font-bold text-[11px] hover:text-ndfm-gold transition-colors flex items-center gap-1">
                      <FastForward size={14} /> {playbackRate}x
                    </button>
                  </div>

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

                  {/* Action Items */}
                  <div className="mt-10 flex flex-col sm:flex-row gap-4 items-center justify-center border-t border-[#E0D6C2]/40 pt-8">
                    <button 
                      onClick={() => window.location.href = `/peticiones?oracion=${encodeURIComponent(selected.title)}`}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-ndfm-dark text-ndfm-gold font-sans font-bold text-[13px] px-6 py-3.5 rounded-full hover:bg-black transition-colors shadow-lg border border-ndfm-gold/20"
                    >
                      🙏 Orar esta Intercesión Ahora
                    </button>
                    
                    <button 
                      onClick={() => {
                        if (navigator.share) {
                          navigator.share({
                            title: selected.title,
                            text: selected.subtitulo,
                            url: window.location.href,
                          }).catch(console.error);
                        } else {
                          navigator.clipboard.writeText(window.location.href);
                          alert("Enlace copiado al portapapeles");
                        }
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-[#2E2A25] font-sans font-bold text-[13px] px-6 py-3.5 rounded-full hover:bg-gray-50 transition-colors shadow border border-[#E0D6C2]"
                    >
                      <Share size={16} /> Compartir este Devocional
                    </button>
                    
                    <button 
                      onClick={async () => {
                        setCompleted(true);
                        if (user) {
                          const me = await base44.auth.me();
                          if (me) await base44.auth.updateMe({ points: (me.points || 0) + 10, streak: (me.streak || 0) + 1 });
                        }
                        alert("¡Devocional completado! Has ganado puntos y aumentado tu racha de lectura.");
                      }}
                      className={`w-full sm:w-auto flex items-center justify-center gap-2 font-sans font-bold text-[13px] px-6 py-3.5 rounded-full transition-colors shadow ${completed ? 'bg-green-500 text-white' : 'bg-[#E0D6C2]/30 text-[#4A4641] hover:bg-[#E0D6C2]/50'}`}
                    >
                      <CheckCircle size={16} /> {completed ? 'Completado' : 'Marcar como Completado'}
                    </button>
                  </div>

                  {/* Comentarios */}
                  <div className="mt-12 pt-10 border-t border-[#E0D6C2]/40">
                    <h3 className="font-serif font-bold text-[22px] text-[#2E2A25] mb-6 flex items-center gap-2">
                      <MessageSquare size={20} className="text-ndfm-gold-deep" /> Comentarios y Reflexiones
                    </h3>
                    
                    {user ? (
                      <div className="flex gap-3 mb-8">
                        <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 flex-shrink-0 overflow-hidden border border-ndfm-gold/30">
                          {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <User size={20} className="m-auto mt-2 text-ndfm-gold-deep" />}
                        </div>
                        <div className="flex-1 relative">
                          <textarea value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Comparte lo que el Padre te habló a través de este devocional..." className="w-full bg-white border border-[#E0D6C2] rounded-2xl px-4 py-3 font-sans text-[14px] text-[#2E2A25] focus:outline-none focus:border-ndfm-gold resize-none" rows="2" />
                          <button onClick={handlePostComment} disabled={!newComment.trim() || sendingComment} className="absolute bottom-3 right-3 bg-ndfm-gold hover:bg-ndfm-gold-deep text-white p-2 rounded-full disabled:opacity-50 transition-colors">
                            <Send size={14} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[13px] font-sans text-[#706B61] bg-white p-4 rounded-xl border border-[#E0D6C2] mb-8 text-center">Inicia sesión para unirte a la conversación y compartir.</p>
                    )}
                    
                    <div className="space-y-4">
                      {comentarios.length === 0 ? (
                        <p className="text-center font-sans text-[13px] text-[#706B61] py-4">Sé el primero en compartir tu reflexión.</p>
                      ) : (
                        comentarios.map(com => (
                          <div key={com.id} className="flex gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0 overflow-hidden">
                              {com.user_avatar ? <img src={com.user_avatar} className="w-full h-full object-cover" /> : <User size={20} className="m-auto mt-2 text-slate-400" />}
                            </div>
                            <div className="flex-1 bg-white p-4 rounded-2xl rounded-tl-sm border border-[#E0D6C2] shadow-sm">
                              <div className="flex justify-between items-start mb-1">
                                <span className="font-serif font-bold text-[14px] text-[#2E2A25]">{com.user_name}</span>
                                <span className="font-sans text-[10px] text-[#706B61]">{new Date(com.date).toLocaleDateString()}</span>
                              </div>
                              <p className="font-serif text-[14px] text-[#4A4641] leading-relaxed mb-3">{com.text}</p>
                              <div className="flex items-center gap-1">
                                <button onClick={() => handleLikeComment(com)} className={`flex items-center gap-1.5 text-[11px] font-sans font-bold transition-colors ${com.liked_by?.includes(user?.email) ? 'text-red-500' : 'text-[#706B61] hover:text-red-500'}`}>
                                  <Heart size={14} className={com.liked_by?.includes(user?.email) ? 'fill-red-500' : ''} /> {com.likes > 0 ? com.likes : 'Me gusta'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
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
                 <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image_url: url})} contextHint="devotional article cover, spiritual and warm" />
                 </div>

              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título del Devocional *" className="w-full px-4 py-3.5 font-serif text-[18px] font-bold bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.subtitulo} onChange={e => setFormData({...formData, subtitulo: e.target.value})} placeholder="Subtítulo o pensamiento corto" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              
              <div className="grid grid-cols-2 gap-4">
                <input value={formData.dia} onChange={e => setFormData({...formData, dia: e.target.value})} placeholder="Día (ej: Día 1)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                <input type="date" value={formData.fecha} onChange={e => setFormData({...formData, fecha: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              </div>
              
              <textarea value={formData.versiculo} onChange={e => setFormData({...formData, versiculo: e.target.value})} placeholder="Versículo Clave (Ej: Porque de tal manera amó el Padre al mundo... Juan 3:16)" rows={2} className="w-full px-4 py-3 font-serif italic text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white resize-none" />
              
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