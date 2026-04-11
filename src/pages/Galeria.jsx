import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { X, Image as ImageIcon, Upload, Trash2, Wand2, Filter, Layers } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Galeria() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [lightbox, setLightbox] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState(["Todos"]);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [loading, setLoading] = useState(true);
  
  const [uploading, setUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showGenerateForm, setShowGenerateForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', category: 'Eventos' });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  const loadData = async () => {
    try {
      const res = await base44.entities.GaleriaMedia.list('-created_date', 100);
      setPhotos(res);
      const cats = new Set(["Todos"]);
      res.forEach(p => { if (p.category) cats.add(p.category) });
      setCategories(Array.from(cats));
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setUploading(true);
    try {
      // Optimización: Subida de fotos en paralelo
      const uploadPromises = selectedFiles.map(async (file) => {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        return base44.entities.GaleriaMedia.create({
          title: formData.title || file.name,
          category: formData.category || 'Eventos',
          image_url: file_url
        });
      });
      
      await Promise.all(uploadPromises);

      setShowUploadForm(false);
      setFormData({ title: '', category: 'Eventos' });
      setSelectedFiles([]);
      loadData();
    } catch (e) {
      console.error(e);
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
        category: formData.category || "Arte",
        image_url: url
      });
      setShowGenerateForm(false);
      setFormData({ title: '', category: 'Arte' });
      setPrompt("");
      loadData();
    } catch (e) {
      alert("Error generando foto");
    }
    setGenerating(false);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar esta foto permanentemente?")) return;
    await base44.entities.GaleriaMedia.delete(id);
    loadData();
    setLightbox(null);
  };

  const filteredPhotos = activeCategory === "Todos" ? photos : photos.filter(p => p.category === activeCategory);

  return (
    <div className="bg-ndfm-dark min-h-screen font-serif text-white">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">
              <Layers size={14} /> MEDIA
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1 }}>Álbumes de Eventos</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Momentos de fe, comunidad y la presencia de Dios en nuestra iglesia organizados por eventos.</p>
            {isAdmin && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                <button onClick={() => setShowUploadForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                  <Upload size={14} /> Subir Nueva Foto
                </button>
                <button onClick={() => setShowGenerateForm(true)} className="flex items-center gap-2 bg-purple-500 text-white font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-[0_4px_15px_rgba(168,85,247,0.4)] hover:bg-purple-400 transition-all">
                  <Wand2 size={14} /> Generar con IA
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1400px] mx-auto">
        
        {/* Category Tabs */}
        {!loading && photos.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10 pb-4 border-b border-white/10">
            <Filter size={16} className="text-white/40 mr-2" />
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setActiveCategory(cat)} 
                className={`font-sans text-[12px] font-bold px-6 py-2.5 rounded-full transition-all border ${activeCategory === cat ? 'bg-ndfm-gold border-ndfm-gold text-ndfm-dark shadow-[0_0_15px_rgba(209,171,92,0.3)]' : 'bg-transparent border-white/10 text-white/60 hover:border-ndfm-gold/50 hover:text-white'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl max-w-[800px] mx-auto">
             <ImageIcon size={48} className="text-white/20 mx-auto mb-4" />
             <p className="font-serif text-white/50 text-[18px]">No hay fotos en esta categoría.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            <AnimatePresence>
              {filteredPhotos.map((item, idx) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  key={item.id} 
                  className="break-inside-avoid cursor-pointer rounded-2xl group relative overflow-hidden bg-black/20 border border-white/10 hover:border-ndfm-gold/50 transition-colors" 
                  onClick={() => setLightbox(item)}
                >
                  {isAdmin && (
                    <button onClick={(e) => handleDelete(item.id, e)} className="absolute top-3 right-3 z-10 bg-red-500/90 text-white p-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:scale-110 shadow-lg">
                      <Trash2 size={14} />
                    </button>
                  )}
                  <img src={item.image_url} alt={item.title || "Foto"} className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700" />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                    {item.category && <span className="font-sans text-[10px] font-bold tracking-wider text-ndfm-gold uppercase mb-1">{item.category}</span>}
                    <h3 className="font-serif font-bold text-white text-[16px] leading-tight">{item.title || "Captura"}</h3>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {showUploadForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowUploadForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Subir Fotos de Evento</h3>
              <button onClick={() => setShowUploadForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input type="file" accept="image/*" multiple onChange={e => setSelectedFiles(Array.from(e.target.files))} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
              {selectedFiles.length > 0 && <p className="text-[11px] text-ndfm-gold">{selectedFiles.length} archivo(s) seleccionado(s)</p>}
              
              <div className="relative">
                <input list="categories-list" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Nombre del Evento (Ej: Retiro Jóvenes 2026)" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <datalist id="categories-list">
                  {categories.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título o descripción (Opcional)" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              
              <button onClick={handleUpload} disabled={uploading || selectedFiles.length === 0 || !formData.category} className="w-full py-4 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                {uploading ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Subir Foto(s) al Evento"}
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
              <input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Categoría (Ej: Arte, Creativo)" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400 transition-all" />
              
              <button onClick={handleGenerate} disabled={generating || !prompt} className="w-full py-4 mt-2 rounded-xl bg-purple-500 text-white font-sans font-bold text-[14px] hover:bg-purple-400 transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                {generating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Generar Foto"}
              </button>
            </div>
          </div>
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.95)] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"><X size={20} /></button>
          <div className="relative max-w-5xl w-full max-h-[90vh] group flex flex-col items-center">
             <img src={lightbox.image_url} alt={lightbox.title || "Foto"} className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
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