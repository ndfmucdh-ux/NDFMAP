import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { X, Image as ImageIcon, Upload, Plus, Trash2, Wand2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function Galeria() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [lightbox, setLightbox] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [uploading, setUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showGenerateForm, setShowGenerateForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', category: '' });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setUploading(true);
    try {
      const nuevas = [];
      for (const file of selectedFiles) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const nueva = await base44.entities.GaleriaMedia.create({
          title: formData.title || file.name,
          category: formData.category || 'General',
          image_url: file_url
        });
        nuevas.push(nueva);
      }
      setPhotos([...nuevas, ...photos]);
      setShowUploadForm(false);
      setFormData({ title: '', category: '' });
      setSelectedFiles([]);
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
      const nueva = await base44.entities.GaleriaMedia.create({
        title: formData.title || "Imagen Generada",
        category: formData.category || "Generativo",
        image_url: url
      });
      setPhotos([nueva, ...photos]);
      setShowGenerateForm(false);
      setFormData({ title: '', category: '' });
      setPrompt("");
    } catch (e) {
      console.error(e);
      alert("Error generando foto");
    }
    setGenerating(false);
  };

  useEffect(() => {
    base44.entities.GaleriaMedia.list('-created_date', 50)
      .then(res => {
        setPhotos(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar esta foto permanentemente?")) return;
    await base44.entities.GaleriaMedia.delete(id);
    setPhotos(photos.filter(p => p.id !== id));
    setLightbox(null);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">GALERÍA</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Galería y Media</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Momentos de fe, comunidad y la presencia de Dios en nuestra iglesia.</p>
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
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl max-w-[800px] mx-auto">
             <ImageIcon size={48} className="text-white/20 mx-auto mb-4" />
             <p className="font-serif text-white/50 text-[18px]">Aún no hay fotos en la galería.</p>
          </div>
        ) : (
          <div className="max-w-[1200px] mx-auto columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {photos.map((item) => (
              <div key={item.id} className="break-inside-avoid cursor-pointer overflow-hidden rounded-2xl group relative" onClick={() => setLightbox(item)}>
                {isAdmin && (
                  <button onClick={(e) => handleDelete(item.id, e)} className="absolute top-3 right-3 z-10 bg-red-500/90 text-white p-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:scale-110 shadow-lg">
                    <Trash2 size={14} />
                  </button>
                )}
                <img src={item.image_url} alt={item.title || "Foto"} className="w-full h-auto object-cover group-hover:scale-[1.04] transition-transform duration-500 rounded-2xl" />
                {item.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-white font-sans font-bold text-[14px]">{item.title}</p>
                    {item.category && <p className="text-ndfm-gold font-sans text-[11px] uppercase tracking-wider">{item.category}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showUploadForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6" onClick={() => setShowUploadForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Subir Nueva Foto</h3>
              <button onClick={() => setShowUploadForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <p className="font-sans text-[11px] text-white/50 mb-1 -mt-2">Puedes seleccionar múltiples fotos a la vez.</p>
              <input type="file" accept="image/*" multiple onChange={e => setSelectedFiles(Array.from(e.target.files))} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
              {selectedFiles.length > 0 && <p className="text-[11px] text-ndfm-gold">{selectedFiles.length} archivo(s) seleccionado(s)</p>}
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título de la imagen" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              <input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Categoría (ej: Eventos, Jóvenes, General)" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              
              <div className="flex gap-3 pt-4">
                <button onClick={() => setShowUploadForm(false)} className="flex-1 py-3 rounded-full border border-white/15 font-sans font-bold text-[13px] text-white/55 hover:border-white/30 transition-all">Cancelar</button>
                <button onClick={handleUpload} disabled={uploading || selectedFiles.length === 0} className="flex-1 py-3 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                  {uploading ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Subir Foto(s)"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showGenerateForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6" onClick={() => setShowGenerateForm(false)}>
          <div className="bg-ndfm-surface border border-purple-500/30 rounded-3xl p-8 max-w-[500px] w-full shadow-[0_10px_40px_rgba(168,85,247,0.15)]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px] flex items-center gap-2"><Wand2 size={20} className="text-purple-400"/> Generar con IA</h3>
              <button onClick={() => setShowGenerateForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe la imagen que deseas generar detalladamente..." rows={4} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400 transition-all resize-none" />
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título de la imagen" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400 transition-all" />
              <input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Categoría (ej: Arte, Creativo)" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400 transition-all" />
              
              <div className="flex gap-3 pt-4">
                <button onClick={() => setShowGenerateForm(false)} className="flex-1 py-3 rounded-full border border-white/15 font-sans font-bold text-[13px] text-white/55 hover:border-white/30 transition-all">Cancelar</button>
                <button onClick={handleGenerate} disabled={generating || !prompt} className="flex-1 py-3 rounded-full bg-purple-500 text-white font-sans font-bold text-[13px] hover:bg-purple-400 transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                  {generating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Generar Foto"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.95)] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"><X size={20} /></button>
          <div className="relative max-w-full max-h-[90vh] group">
             <img src={lightbox.image_url} alt={lightbox.title || "Foto"} className="max-w-full max-h-[90vh] object-contain rounded-2xl" onClick={e => e.stopPropagation()} />
             {lightbox.title && (
               <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent rounded-b-2xl pointer-events-none">
                 <h3 className="text-white font-serif font-bold text-[24px]">{lightbox.title}</h3>
                 {lightbox.category && <p className="text-ndfm-gold font-sans text-[13px] uppercase tracking-wider">{lightbox.category}</p>}
               </div>
             )}
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}