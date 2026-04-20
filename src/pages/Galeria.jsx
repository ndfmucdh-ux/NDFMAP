import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { X, Image as ImageIcon, Upload, Trash2, Wand2, Layers, Folder, CheckSquare, MoveRight, ArrowLeft, Filter, Play, Video as VideoIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import EditableHeader from "../components/EditableHeader";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Galeria() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [lightbox, setLightbox] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [view, setView] = useState('albums'); // 'albums' | 'photos'
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [filterType, setFilterType] = useState('all'); // all, image, video
  
  // Selection mode
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const [uploading, setUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showGenerateForm, setShowGenerateForm] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);

  const [formData, setFormData] = useState({ title: '', category: 'Eventos' });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  const loadData = async () => {
    try {
      const res = await base44.entities.GaleriaMedia.list('-created_date', 500);
      setPhotos(res);
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  // Compute albums
  const albums = {};
  photos.forEach(p => {
    const cat = p.category || 'Eventos Generales';
    if (!albums[cat]) albums[cat] = [];
    albums[cat].push(p);
  });
  const albumNames = Object.keys(albums).sort();

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setUploading(true);
    try {
      const uploadPromises = selectedFiles.map(async (file) => {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const media_type = file.type.startsWith('video/') ? 'video' : 'image';
        return base44.entities.GaleriaMedia.create({
          title: formData.title || file.name,
          category: formData.category || 'Eventos Generales',
          image_url: file_url,
          media_type: media_type
        });
      });
      await Promise.all(uploadPromises);
      setShowUploadForm(false);
      setFormData({ title: '', category: 'Eventos Generales' });
      setSelectedFiles([]);
      loadData();
    } catch (e) {
      alert("Error subiendo foto(s)");
    }
    setUploading(false);
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setGenerating(true);
    try {
      const { url } = await base44.integrations.Core.GenerateImage({ prompt });
      await base44.entities.GaleriaMedia.create({
        title: formData.title || "Imagen Generada",
        category: formData.category || "Arte y Fe",
        image_url: url
      });
      setShowGenerateForm(false);
      setFormData({ title: '', category: 'Arte y Fe' });
      setPrompt("");
      loadData();
    } catch (e) {
      alert("Error generando foto");
    }
    setGenerating(false);
  };

  const handleDeleteSelected = async () => {
    if (!confirm(`¿Eliminar ${selectedIds.size} fotos permanentemente?`)) return;
    const promises = Array.from(selectedIds).map(id => base44.entities.GaleriaMedia.delete(id));
    await Promise.all(promises);
    setSelectedIds(new Set());
    setSelectionMode(false);
    loadData();
  };

  const handleMoveSelected = async (newCategory) => {
    if (!newCategory.trim()) return;
    const promises = Array.from(selectedIds).map(id => base44.entities.GaleriaMedia.update(id, { category: newCategory }));
    await Promise.all(promises);
    setSelectedIds(new Set());
    setSelectionMode(false);
    setShowMoveModal(false);
    loadData();
    if (activeAlbum) setActiveAlbum(newCategory);
  };

  const toggleSelection = (id) => {
    const newSel = new Set(selectedIds);
    if (newSel.has(id)) newSel.delete(id);
    else newSel.add(id);
    setSelectedIds(newSel);
  };

  const albumPhotos = activeAlbum ? albums[activeAlbum] || [] : [];
  const filteredPhotos = albumPhotos.filter(p => filterType === 'all' || p.media_type === filterType || (!p.media_type && filterType === 'image'));

  return (
    <div className="bg-ndfm-dark min-h-screen font-serif text-white pb-24">
      <Nav />
      {/* Hero Header */}
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Galería" />
        <EditableHeader 
          pageId="galeria"
          icon={Layers}
          defaultTag="MEDIA"
          defaultTitle="Galería y Media"
          defaultSubtitle="Revive los momentos, retiros y servicios que han marcado a nuestra congregación."
          defaultImage="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            {isAdmin && (
              <div className="flex flex-wrap items-center justify-center gap-4">
                <button onClick={() => setShowUploadForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                  <Upload size={14} /> Subir Archivos
                </button>
                <button onClick={() => setShowGenerateForm(true)} className="flex items-center gap-2 bg-purple-500 text-white font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-[0_4px_15px_rgba(168,85,247,0.4)] hover:bg-purple-400 transition-all">
                  <Wand2 size={14} /> Generar Arte con IA
                </button>
              </div>
            )}
        </div>
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1400px] mx-auto">
        <MinistryDailyQuest
          ministryId="galeria"
          questTitle="Explora Recuerdos"
          questDescription="Mira un álbum y comparte una foto favorita con alguien"
          xpReward={15}
        />
      </div>
      <div className="py-10 px-6 lg:px-20 max-w-[1400px] mx-auto">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : view === 'albums' ? (
          /* ALBUMS VIEW */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {albumNames.length === 0 ? (
               <div className="col-span-full text-center py-20 text-white/50">No hay álbumes creados aún. Sube fotos para comenzar.</div>
            ) : (
              albumNames.map(name => {
                const albumPics = albums[name];
                const cover = albumPics[Math.floor(Math.random() * albumPics.length)]?.image_url;
                return (
                  <motion.div 
                    key={name}
                    initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}}
                    onClick={() => { setActiveAlbum(name); setView('photos'); }}
                    className="relative group cursor-pointer bg-ndfm-surface border border-white/10 rounded-[2rem] overflow-hidden aspect-[4/3] flex flex-col justify-end hover:border-ndfm-gold transition-colors shadow-xl"
                  >
                    <div className="absolute inset-0">
                       <img src={cover} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={name} />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
                    </div>
                    <div className="relative z-10 p-6">
                       <div className="flex items-center gap-2 mb-2">
                          <Folder size={16} className="text-ndfm-gold" />
                          <span className="font-sans text-[11px] font-bold tracking-wider text-ndfm-gold uppercase">{albumPics.length} Fotos</span>
                       </div>
                       <h3 className="font-serif font-bold text-[24px] text-white leading-tight">{name}</h3>
                    </div>
                  </motion.div>
                )
              })
            )}
          </div>
        ) : (
          /* PHOTOS VIEW */
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-ndfm-surface p-4 rounded-2xl border border-white/10 sticky top-[72px] z-40 backdrop-blur-xl">
               <button onClick={() => { setView('albums'); setActiveAlbum(null); setSelectionMode(false); setSelectedIds(new Set()); }} className="flex items-center gap-2 text-white/60 hover:text-ndfm-gold font-sans text-[13px] font-bold transition-colors">
                 <ArrowLeft size={16} /> Álbumes
               </button>
               <h2 className="font-serif font-bold text-[24px] flex-1 text-center md:text-left md:ml-6">{activeAlbum}</h2>
               
               <div className="flex items-center gap-2 bg-black/40 rounded-xl p-1 border border-white/5 mr-4 hidden md:flex">
                 <button onClick={() => setFilterType('all')} className={`px-4 py-1.5 rounded-lg text-[12px] font-bold font-sans transition-colors ${filterType === 'all' ? 'bg-ndfm-gold text-ndfm-dark' : 'text-white/50 hover:text-white'}`}>Todos</button>
                 <button onClick={() => setFilterType('image')} className={`px-4 py-1.5 rounded-lg text-[12px] font-bold font-sans transition-colors ${filterType === 'image' ? 'bg-ndfm-gold text-ndfm-dark' : 'text-white/50 hover:text-white'}`}>Fotos</button>
                 <button onClick={() => setFilterType('video')} className={`px-4 py-1.5 rounded-lg text-[12px] font-bold font-sans transition-colors flex items-center gap-1 ${filterType === 'video' ? 'bg-ndfm-gold text-ndfm-dark' : 'text-white/50 hover:text-white'}`}><Play size={12}/> Videos</button>
               </div>

               {isAdmin && (
                 <div className="flex items-center gap-2 md:gap-3 ml-auto">
                   {selectionMode ? (
                     <>
                       <span className="font-sans text-[11px] md:text-[12px] text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full hidden md:inline-block">{selectedIds.size} seleccionadas</span>
                       <button onClick={() => setShowMoveModal(true)} disabled={selectedIds.size===0} className="flex items-center gap-1 text-[11px] md:text-[12px] bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-2 rounded-lg disabled:opacity-30 transition-colors"><MoveRight size={14}/> Mover</button>
                       <button onClick={handleDeleteSelected} disabled={selectedIds.size===0} className="flex items-center gap-1 text-[11px] md:text-[12px] bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-2 rounded-lg disabled:opacity-30 transition-colors"><Trash2 size={14}/> Borrar</button>
                       <button onClick={() => { setSelectionMode(false); setSelectedIds(new Set()); }} className="text-white/50 hover:text-white font-sans text-[11px] md:text-[12px] px-2">Cancelar</button>
                     </>
                   ) : (
                     <button onClick={() => setSelectionMode(true)} className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-[12px] font-sans font-bold hover:bg-white/10 transition-colors">
                       <CheckSquare size={14} /> Gestión Masiva
                     </button>
                   )}
                 </div>
               )}
            </div>

            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
              <AnimatePresence>
                {filteredPhotos.map((item) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={item.id} 
                    className={`break-inside-avoid cursor-pointer rounded-2xl group relative overflow-hidden bg-black/20 border transition-all ${selectionMode && selectedIds.has(item.id) ? 'border-ndfm-gold ring-2 ring-ndfm-gold/50 shadow-[0_0_20px_rgba(209,171,92,0.4)]' : 'border-white/10 hover:border-ndfm-gold/50'}`}
                    onClick={() => selectionMode ? toggleSelection(item.id) : setLightbox(item)}
                  >
                    {selectionMode && (
                      <div className={`absolute top-4 left-4 z-20 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${selectedIds.has(item.id) ? 'bg-ndfm-gold border-ndfm-gold text-ndfm-dark' : 'bg-black/50 border-white/50 text-transparent'}`}>
                        <CheckSquare size={14} />
                      </div>
                    )}
                    {item.media_type === 'video' ? (
                      <div className="relative w-full h-auto bg-black flex items-center justify-center">
                        <video src={item.image_url} className={`w-full h-auto max-h-[300px] object-cover transition-transform duration-700 ${selectionMode && selectedIds.has(item.id) ? 'scale-105 opacity-80' : 'group-hover:scale-105'}`} muted loop playsInline />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-12 h-12 rounded-full bg-black/60 flex items-center justify-center backdrop-blur-md border border-white/20"><Play size={20} className="text-ndfm-gold ml-1" /></div>
                        </div>
                      </div>
                    ) : (
                      <img src={item.image_url} alt={item.title || "Foto"} className={`w-full h-auto object-cover transition-transform duration-700 ${selectionMode && selectedIds.has(item.id) ? 'scale-105 opacity-80' : 'group-hover:scale-105'}`} />
                    )}
                    {!selectionMode && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                        <h3 className="font-serif font-bold text-white text-[16px] leading-tight">{item.title || "Captura"}</h3>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            {albumPhotos.length === 0 && <div className="text-center py-20 text-white/50">El álbum está vacío.</div>}
          </div>
        )}
      </div>

      {showUploadForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowUploadForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Subir Fotos</h3>
              <button onClick={() => setShowUploadForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input type="file" accept="image/*,video/*" multiple onChange={e => setSelectedFiles(Array.from(e.target.files))} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
              {selectedFiles.length > 0 && <p className="text-[11px] text-ndfm-gold">{selectedFiles.length} archivo(s) seleccionado(s)</p>}
              
              <div className="relative">
                <input list="categories-list" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Nombre del Álbum o Evento (Ej: Retiro Jóvenes)" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <datalist id="categories-list">
                  {albumNames.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título o descripción (Opcional)" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              
              <button onClick={handleUpload} disabled={uploading || selectedFiles.length === 0 || !formData.category} className="w-full py-4 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                {uploading ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Procesar y Subir"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showGenerateForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowGenerateForm(false)}>
          <div className="bg-ndfm-surface border border-purple-500/30 rounded-3xl p-8 max-w-[500px] w-full shadow-[0_10px_40px_rgba(168,85,247,0.15)]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px] flex items-center gap-2"><Wand2 size={20} className="text-purple-400"/> Generar con IA</h3>
              <button onClick={() => setShowGenerateForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe la imagen que deseas generar detalladamente..." rows={4} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400 transition-all resize-none" />
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título de la imagen" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400 transition-all" />
              <input list="categories-list" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Asignar al Álbum (Ej: Arte)" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400 transition-all" />
              
              <button onClick={handleGenerate} disabled={generating || !prompt} className="w-full py-4 mt-2 rounded-xl bg-purple-500 text-white font-sans font-bold text-[14px] hover:bg-purple-400 transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                {generating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Generar Foto"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showMoveModal && (
         <div className="fixed inset-0 z-[110] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowMoveModal(false)}>
           <div className="bg-ndfm-surface border border-white/20 rounded-3xl p-8 max-w-[400px] w-full shadow-2xl" onClick={e=>e.stopPropagation()}>
              <h3 className="font-serif font-bold text-[20px] mb-4">Mover {selectedIds.size} fotos a:</h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                 {albumNames.filter(n => n !== activeAlbum).map(name => (
                    <button key={name} onClick={() => handleMoveSelected(name)} className="w-full text-left px-4 py-3 rounded-xl bg-white/5 hover:bg-ndfm-gold/20 hover:text-ndfm-gold font-sans text-[14px] transition-colors flex justify-between items-center group">
                      {name}
                      <ArrowLeft size={14} className="opacity-0 group-hover:opacity-100 rotate-180" />
                    </button>
                 ))}
                 <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-[12px] text-white/50 mb-3">O crear nuevo álbum:</p>
                    <div className="flex gap-2">
                      <input type="text" id="newAlbumName" placeholder="Nombre del nuevo álbum" className="flex-1 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-ndfm-gold" onKeyDown={e => {
                         if (e.key === 'Enter' && e.target.value) handleMoveSelected(e.target.value);
                      }} />
                      <button onClick={() => {
                        const val = document.getElementById('newAlbumName').value;
                        if(val) handleMoveSelected(val);
                      }} className="bg-ndfm-gold text-ndfm-dark px-4 rounded-xl font-bold">Ir</button>
                    </div>
                 </div>
              </div>
           </div>
         </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.95)] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"><X size={20} /></button>
          <div className="relative max-w-5xl w-full max-h-[90vh] group flex flex-col items-center">
             {lightbox.media_type === 'video' ? (
               <video src={lightbox.image_url} controls autoPlay className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl bg-black" onClick={e => e.stopPropagation()} />
             ) : (
               <img src={lightbox.image_url} alt={lightbox.title || "Foto"} className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
             )}
             <div className="mt-6 text-center" onClick={e => e.stopPropagation()}>
               <h3 className="text-white font-serif font-bold text-[24px] mb-1">{lightbox.title || "Captura"}</h3>
               {lightbox.category && <span className="inline-block bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[11px] px-4 py-1.5 rounded-full uppercase tracking-wider">{lightbox.category}</span>}
             </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}