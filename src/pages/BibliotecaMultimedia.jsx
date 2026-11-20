import React, { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { Play, Heart, Bookmark, Download, Filter, BookOpen, Music, Video, Star, Search, X, Edit, Trash2 } from "lucide-react";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import GlassCard from "../components/shared/GlassCard";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function BibliotecaMultimedia() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [media, setMedia] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [categoryFilter, setCategoryFilter] = useState("Todos");
  const [typeFilter, setTypeFilter] = useState("Todos");
  const [search, setSearch] = useState("");
  
  const [activeVideo, setActiveVideo] = useState(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const navigate = useNavigate();

  // Admin
  const [showAdmin, setShowAdmin] = useState(false);
  const [form, setForm] = useState({ title: "", type: "predicacion", category: "General", ministry: "General", video_url: "", thumbnail: "", description: "" });

  const categories = ["Todos", "Matrimonio", "Finanzas", "Liderazgo", "Jóvenes", "Infantil", "General"];
  const types = [{id: "Todos", icon: Filter}, {id: "predicacion", icon: Video}, {id: "curso", icon: BookOpen}, {id: "musica", icon: Music}];

  const loadData = async () => {
    try {
      const res = await base44.entities.BibliotecaMedia.list("-created_date", 100);
      setMedia(res);
      if (user) {
        const prog = await base44.entities.BibliotecaProgreso.filter({ user_email: user.email }, "-created_date", 100);
        setProgress(prog);
      }
    } catch(e) {
      toast.error("No se pudo cargar la biblioteca.");
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user]);

  const handleSaveMedia = async () => {
    if (!form.title || !form.video_url) return;
    try {
      if (form.id) {
        await base44.entities.BibliotecaMedia.update(form.id, form);
      } else {
        await base44.entities.BibliotecaMedia.create(form);
      }
      setShowAdmin(false);
      setForm({ id: undefined, title: "", type: "predicacion", category: "General", ministry: "General", video_url: "", thumbnail: "", description: "" });
      loadData();
    } catch(e) {
      toast.error("No se pudo guardar el contenido.");
    }
  };

  const handleEdit = (m) => {
    setForm({
      id: m.id,
      title: m.title || "",
      type: m.type || "predicacion",
      category: m.category || "General",
      ministry: m.ministry || "General",
      video_url: m.video_url || "",
      thumbnail: m.thumbnail || "",
      description: m.description || ""
    });
    setShowAdmin(true);
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este contenido?")) return;
    try {
      await base44.entities.BibliotecaMedia.delete(id);
      loadData();
      toast.success("Contenido eliminado.");
    } catch (error) {
      toast.error("No se pudo eliminar el contenido.");
    }
  };

  const handleToggleFavorite = async (e, m) => {
    e.stopPropagation();
    if (!user) { toast.error("Inicia sesión para guardar favoritos"); return; }
    const existing = progress.find(p => p.media_id === m.id);
    if (existing) {
      try {
        const up = await base44.entities.BibliotecaProgreso.update(existing.id, { is_favorite: !existing.is_favorite });
        setProgress(prev => prev.map(p => p.id === existing.id ? up : p));
      } catch (error) {
        toast.error("No se pudo actualizar el favorito.");
      }
    } else {
      try {
        const nw = await base44.entities.BibliotecaProgreso.create({
          user_email: user.email, media_id: m.id, progress_seconds: 0, is_favorite: true
        });
        setProgress([...progress, nw]);
      } catch (error) {
        toast.error("No se pudo guardar el favorito.");
      }
    }
  };

  const handlePlay = (m) => {
    setActiveVideo(m);
    const existing = progress.find(p => p.media_id === m.id);
    setVideoProgress(existing?.progress_seconds || 0);
  };

  const closeVideo = async () => {
    if (user && activeVideo) {
      const existing = progress.find(p => p.media_id === activeVideo.id);
      const newProgress = videoProgress + 120; // Simulamos que avanzó 2 minutos
      if (existing) {
        const up = await base44.entities.BibliotecaProgreso.update(existing.id, { progress_seconds: newProgress });
        setProgress(prev => prev.map(p => p.id === existing.id ? up : p));
      } else {
        const nw = await base44.entities.BibliotecaProgreso.create({
          user_email: user.email, media_id: activeVideo.id, progress_seconds: newProgress, is_favorite: false
        });
        setProgress([...progress, nw]);
      }
    }
    setActiveVideo(null);
  };

  const filtered = media.filter(m => 
    (categoryFilter === "Todos" || m.category === categoryFilter) &&
    (typeFilter === "Todos" || m.type === typeFilter) &&
    (m.title.toLowerCase().includes(search.toLowerCase()) || m.description?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <PageHero
        pageId="biblioteca-multimedia" icon={Play} tag="RECURSOS" title="Biblioteca Multimedia"
        subtitle="Cursos, predicaciones y alabanza. Guarda tus favoritos y continúa viendo desde donde te quedaste."
        image="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80"
        mobileTitle="Biblioteca" backFallback="/mensajes-hub"
      />

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="biblioteca"
          questTitle="Recurso del Día"
          questDescription="Mira o escucha un recurso de la biblioteca multimedia"
          xpReward={20}
        />
      </div>
      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 mb-10 justify-between items-center bg-calm-paper border border-calm-line rounded-3xl p-4">
          <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto custom-scrollbar pb-2 lg:pb-0">
            {types.map(t => (
              <button 
                key={t.id} 
                onClick={() => setTypeFilter(t.id)} 
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans font-bold text-[12px] whitespace-nowrap transition-colors ${typeFilter === t.id ? 'bg-calm-sage text-calm-paper' : 'bg-calm-sand/60 text-calm-muted hover:bg-calm-sand hover:text-calm-ink'}`}
              >
                <t.icon size={14} /> {t.id === 'predicacion' ? 'Predicaciones' : t.id === 'curso' ? 'Cursos' : t.id === 'musica' ? 'Música' : 'Todo'}
              </button>
            ))}
          </div>
          
          <div className="flex w-full lg:w-auto gap-4">
            <NativeSelect value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-4 py-2.5 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none">
              {categories.map(c => <option key={c} value={c} className="bg-calm-bg">{c}</option>)}
            </NativeSelect>
            <div className="relative flex-1 lg:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-calm-muted" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="w-full pl-9 pr-4 py-2.5 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none" />
            </div>
            <button onClick={() => navigate('/mis-descargas')} className="bg-calm-sage/10 hover:bg-calm-sage/20 text-calm-sage px-4 py-2.5 rounded-xl font-bold text-[12px] transition-colors flex items-center gap-2 border border-calm-sage/20">
              <Download size={14} /> Mis Descargas
            </button>
            {isAdmin && (
              <button onClick={() => setShowAdmin(true)} className="bg-calm-sand hover:bg-calm-sand text-calm-ink px-4 py-2.5 rounded-xl font-bold text-[13px] transition-colors">
                Admin
              </button>
            )}
          </div>
        </div>

        {/* Continue Watching Section */}
        {user && progress.some(p => p.progress_seconds > 0) && search === "" && categoryFilter === "Todos" && typeFilter === "Todos" && (
          <div className="mb-12">
            <h2 className="font-cinzel font-medium text-calm-ink text-[22px] mb-6 flex items-center gap-2"><Play className="text-calm-sage" /> Continuar Viendo</h2>
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {progress.filter(p => p.progress_seconds > 0).map(p => {
                const item = media.find(m => m.id === p.media_id);
                if (!item) return null;
                return (
                  <div key={p.id} onClick={() => handlePlay(item)} className="w-[280px] shrink-0 cursor-pointer group">
                    <div className="h-36 relative bg-calm-paper rounded-2xl overflow-hidden border border-calm-line mb-3">
                      <img src={item.thumbnail || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80"} className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-0 flex items-center justify-center">
                         <div className="w-12 h-12 bg-calm-sage/90 rounded-full flex items-center justify-center shadow-lg"><Play size={18} className="text-calm-paper ml-1" /></div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-calm-sand">
                         <div className="h-full bg-calm-sage" style={{ width: '45%' }} />
                      </div>
                    </div>
                    <h3 className="font-serif font-bold text-calm-ink text-[14px] truncate">{item.title}</h3>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
             <div className="col-span-full flex justify-center py-20"><div className="w-8 h-8 border-4 border-calm-sage border-t-transparent rounded-full animate-spin" /></div>
          ) : filtered.length === 0 ? (
             <div className="col-span-full text-center py-20 bg-calm-paper rounded-3xl border border-calm-line">
                <Video size={48} className="text-calm-muted mx-auto mb-4" />
                <p className="font-serif text-[18px] text-calm-muted">No hay contenido en esta categoría.</p>
             </div>
          ) : filtered.map(m => {
            const myProg = progress.find(p => p.media_id === m.id);
            const isFav = myProg?.is_favorite;
            
            return (
              <div key={m.id} className="bg-calm-paper border border-calm-line rounded-2xl overflow-hidden group hover:border-calm-sage transition-all cursor-pointer shadow-lg" onClick={() => handlePlay(m)}>
                <div className="h-48 relative bg-black">
                  <img src={m.thumbnail || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80"} className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-calm-paper to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-14 h-14 bg-calm-sage rounded-full flex items-center justify-center shadow-gold"><Play size={24} className="text-calm-paper ml-1" /></div>
                  </div>
                  <div className="absolute top-4 right-4 flex gap-2 z-10">
                    <button onClick={(e) => handleToggleFavorite(e, m)} className="w-8 h-8 rounded-full bg-black/50 backdrop-blur border border-white/20 flex items-center justify-center hover:bg-black/70 transition-colors">
                      <Heart size={14} className={isFav ? "fill-calm-sage text-calm-sage" : "text-on-image"} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); const saved = JSON.parse(localStorage.getItem('ndfm_downloads') || '[]'); if (saved.find(s => s.id === m.id)) { toast('Ya está guardado'); return; } saved.push({ id: m.id, title: m.title, type: m.type, category: m.category, thumbnail: m.thumbnail, video_url: m.video_url, saved_date: new Date().toLocaleDateString() }); localStorage.setItem('ndfm_downloads', JSON.stringify(saved)); toast.success('Guardado para offline ✓'); }} className="w-8 h-8 rounded-full bg-black/50 backdrop-blur border border-white/20 flex items-center justify-center hover:bg-black/70 transition-colors">
                      <Download size={14} className="text-on-image" />
                    </button>
                  </div>
                  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded-md text-on-image font-sans text-[10px] font-bold uppercase tracking-wider border border-white/20">
                    {m.type}
                  </div>
                  
                  {isAdmin && (
                    <div className="absolute top-14 right-4 flex flex-col gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(m); }} className="w-8 h-8 rounded-full bg-white/80 backdrop-blur border border-calm-line flex items-center justify-center hover:bg-white text-calm-slate transition-colors">
                        <Edit size={14} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(m.id); }} className="w-8 h-8 rounded-full bg-red-500/80 backdrop-blur border border-calm-line flex items-center justify-center hover:bg-red-500 text-on-primary transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-sans text-[10px] font-bold text-calm-sage uppercase tracking-wider">{m.category}</span>
                    <span className="w-1 h-1 bg-calm-sand rounded-full" />
                    <span className="font-sans text-[10px] font-bold text-calm-muted uppercase tracking-wider">{m.ministry}</span>
                  </div>
                  <h3 className="font-serif font-bold text-calm-ink text-[18px] mb-2 leading-tight group-hover:text-calm-sage transition-colors">{m.title}</h3>
                  <p className="font-sans text-[13px] text-calm-muted line-clamp-2">{m.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeVideo && (
        <div className="fixed inset-0 z-[200] bg-black/95 flex flex-col items-center justify-center backdrop-blur-sm p-4 md:p-10">
          <div className="w-full max-w-[1000px] flex items-center justify-between mb-4">
            <div>
              <h2 className="font-serif font-bold text-on-image text-[20px]">{activeVideo.title}</h2>
              <p className="font-sans text-[12px] text-on-image">Última visualización guardada</p>
            </div>
            <button onClick={closeVideo} className="p-3 bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)] text-on-image rounded-full transition-colors"><X size={20} /></button>
          </div>
          <div className="w-full max-w-[1000px] aspect-video bg-black rounded-2xl border border-white/20 overflow-hidden shadow-2xl flex items-center justify-center relative">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1609220136736-443140cffec6?w=1200&q=80')] bg-cover bg-center opacity-30" />
            <a href={activeVideo.video_url} target="_blank" rel="noopener noreferrer" className="z-10 bg-calm-sage text-calm-paper font-sans font-bold px-8 py-4 rounded-full flex items-center gap-3 hover:scale-105 transition-transform shadow-gold">
              <Play size={20} /> Reproducir Contenido
            </a>
          </div>
        </div>
      )}

      {showAdmin && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowAdmin(false)}>
          <div className="bg-calm-paper border border-calm-line rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-calm-ink text-[20px]">Subir a Biblioteca</h3>
              <button onClick={() => setShowAdmin(false)} className="p-2 rounded-full hover:bg-calm-sand text-calm-muted"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <p className="font-sans text-[11px] text-calm-muted mb-2 -mt-2">Sube archivos directamente o pega enlaces externos de Google Drive, YouTube, Vimeo, etc.</p>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Título *" className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-serif focus:border-calm-sage outline-none" />
              
              <div className="grid grid-cols-2 gap-3">
                <NativeSelect value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none">
                  <option value="predicacion">Predicación</option>
                  <option value="curso">Curso</option>
                  <option value="musica">Música</option>
                </NativeSelect>
                <NativeSelect value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none">
                  {categories.filter(c=>c!=='Todos').map(c => <option key={c} value={c}>{c}</option>)}
                </NativeSelect>
              </div>

              <input value={form.ministry} onChange={e => setForm({...form, ministry: e.target.value})} placeholder="Ministerio (Ej: SuperKids, Matrimonios)" className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none" />
              <div className="space-y-2">
                <label className="block font-sans text-[12px] text-calm-muted">Subir Archivo o Video</label>
                <input type="file" accept="video/*,audio/*,.pdf,.doc,.docx" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setForm({...form, video_url: file_url});
                  } catch (err) { toast.error("Error subiendo archivo"); }
                }} className="w-full text-[13px] text-calm-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-calm-sage/20 file:text-calm-sage cursor-pointer" />
              </div>
              <input value={form.video_url} onChange={e => setForm({...form, video_url: e.target.value})} placeholder="O ingresa la URL directamente *" className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none" />
              <input value={form.thumbnail} onChange={e => setForm({...form, thumbnail: e.target.value})} placeholder="URL de Miniatura (Opcional)" className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none" />
              
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Descripción breve" rows={3} className="w-full px-4 py-3 bg-calm-sand/60 border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage resize-none outline-none" />

              <button onClick={handleSaveMedia} disabled={!form.title || !form.video_url} className="w-full py-3.5 mt-2 rounded-xl bg-calm-sage text-calm-paper font-sans font-bold text-[14px] shadow-gold hover:bg-calm-ink disabled:opacity-40 outline-none">
                {form.id ? "Guardar Cambios" : "Publicar Contenido"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}