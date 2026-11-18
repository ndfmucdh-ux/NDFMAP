import { useState, useEffect } from "react";
import PageHero from "../components/shared/PageHero";
import AlbumCard from "../components/gallery/AlbumCard";
import PhotoGrid from "../components/gallery/PhotoGrid";
import GalleryLightbox from "../components/gallery/GalleryLightbox";
import { X, Upload, Wand2, Layers, CheckSquare, MoveRight, ArrowLeft, Trash2, Play, Image as ImageIcon, Filter } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";

export default function Galeria() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('albums');
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [filterType, setFilterType] = useState('all');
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
    const res = await base44.entities.GaleriaMedia.list('-created_date', 200);
    setPhotos(res);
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
          media_type
        });
      });
      await Promise.all(uploadPromises);
      setShowUploadForm(false);
      setFormData({ title: '', category: 'Eventos Generales' });
      setSelectedFiles([]);
      loadData();
      toast.success("Archivos subidos correctamente.");
    } catch (e) {
      console.error(e);
      toast.error("Error al subir los archivos. Intenta de nuevo.");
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
      toast.success("Imagen generada y guardada.");
    } catch (e) {
      console.error(e);
      toast.error("Error al generar la imagen. Intenta de nuevo.");
    }
    setGenerating(false);
  };

  const handleDeleteSelected = async () => {
    if (!confirm(`¿Eliminar ${selectedIds.size} fotos permanentemente?`)) return;
    try {
      await Promise.all(Array.from(selectedIds).map(id => base44.entities.GaleriaMedia.delete(id)));
      setSelectedIds(new Set());
      setSelectionMode(false);
      loadData();
      toast.success("Fotos eliminadas.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudieron eliminar. Intenta de nuevo.");
    }
  };

  const handleMoveSelected = async (newCategory) => {
    if (!newCategory.trim()) return;
    try {
      await Promise.all(Array.from(selectedIds).map(id => base44.entities.GaleriaMedia.update(id, { category: newCategory })));
      setSelectedIds(new Set());
      setSelectionMode(false);
      setShowMoveModal(false);
      loadData();
      if (activeAlbum) setActiveAlbum(newCategory);
      toast.success("Fotos movidas.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudieron mover. Intenta de nuevo.");
    }
  };

  const toggleSelection = (id) => {
    const s = new Set(selectedIds);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelectedIds(s);
  };

  const albumPhotos = activeAlbum ? albums[activeAlbum] || [] : [];
  const filteredPhotos = albumPhotos.filter(p => filterType === 'all' || p.media_type === filterType || (!p.media_type && filterType === 'image'));

  return (
    <div className="bg-calm-bg min-h-screen font-serif text-calm-ink">
      <PageHero
        pageId="galeria"
        icon={Layers}
        tag="MEDIA"
        title="Galería y Media"
        subtitle="Revive los momentos, retiros y servicios que han marcado a nuestra congregación."
        image="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80"
        mobileTitle="Galería"
        backFallback="/"
      >
        {isAdmin && (
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 mt-6">
            <button onClick={() => setShowUploadForm(true)} className="flex items-center gap-2 bg-calm-sage text-calm-paper font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-calm-ink transition-all">
              <Upload size={14} /> Subir Archivos
            </button>
            <button onClick={() => setShowGenerateForm(true)} className="flex items-center gap-2 bg-violet-500 text-on-primary font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-[0_4px_15px_rgba(139,92,246,0.4)] hover:bg-violet-400 transition-all">
              <Wand2 size={14} /> Generar Arte IA
            </button>
          </div>
        )}
      </PageHero>

      {/* Stats bar + Album Filter */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-10 pt-6">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex items-center gap-2.5 bg-calm-paper border border-calm-line rounded-xl px-4 py-2.5">
            <ImageIcon size={14} className="text-calm-sage" />
            <span className="font-sans text-[12px] text-calm-muted"><strong className="text-calm-ink">{photos.length}</strong> archivos</span>
          </div>
          <div className="flex items-center gap-2.5 bg-calm-paper border border-calm-line rounded-xl px-4 py-2.5">
            <Layers size={14} className="text-calm-sage" />
            <span className="font-sans text-[12px] text-calm-muted"><strong className="text-calm-ink">{albumNames.length}</strong> álbumes</span>
          </div>
          {view === 'albums' && albumNames.length > 6 && (
            <div className="flex-1 overflow-x-auto">
              <div className="flex gap-1.5">
                {albumNames.map(name => (
                  <button key={name} onClick={() => { setActiveAlbum(name); setView('photos'); }}
                    className="whitespace-nowrap px-3 py-1.5 rounded-full font-sans text-[11px] font-bold bg-calm-sand/60 border border-calm-line text-calm-muted hover:text-calm-sage hover:border-calm-sage/30 transition-all shrink-0">
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 lg:px-10 pb-24">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-calm-line border-t-calm-sage rounded-full animate-spin" />
          </div>
        ) : view === 'albums' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {albumNames.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <ImageIcon size={40} className="text-calm-muted mx-auto mb-3" />
                <p className="text-calm-muted font-sans text-[13px]">No hay álbumes aún. Sube fotos para comenzar.</p>
              </div>
            ) : albumNames.map((name, i) => (
              <AlbumCard
                key={name}
                name={name}
                photos={albums[name]}
                index={i}
                onClick={() => { setActiveAlbum(name); setView('photos'); }}
              />
            ))}
          </div>
        ) : (
          <div>
            {/* Album toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-calm-paper border border-calm-line p-3 rounded-2xl sticky top-[72px] z-40 backdrop-blur-xl">
              <button onClick={() => { setView('albums'); setActiveAlbum(null); setSelectionMode(false); setSelectedIds(new Set()); }} className="flex items-center gap-2 text-calm-muted hover:text-calm-sage font-sans text-[13px] font-bold transition-colors">
                <ArrowLeft size={16} /> Álbumes
              </button>
              <h2 className="font-serif font-bold text-[20px] flex-1 text-center md:text-left md:ml-4">{activeAlbum}</h2>

              <div className="flex items-center gap-1.5 bg-calm-sand/60 rounded-xl p-1 border border-calm-line">
                {[{ id: 'all', label: 'Todos' }, { id: 'image', label: 'Fotos' }, { id: 'video', label: 'Videos', icon: Play }].map(f => (
                  <button key={f.id} onClick={() => setFilterType(f.id)} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold font-sans transition-colors flex items-center gap-1 ${filterType === f.id ? 'bg-calm-sage text-calm-paper' : 'text-calm-muted hover:text-calm-ink'}`}>
                    {f.icon && <f.icon size={10} />} {f.label}
                  </button>
                ))}
              </div>

              {isAdmin && (
                <div className="flex items-center gap-2">
                  {selectionMode ? (
                    <>
                      <span className="font-sans text-[10px] text-calm-sage bg-calm-sage/10 px-2.5 py-1 rounded-full">{selectedIds.size}</span>
                      <button onClick={() => setShowMoveModal(true)} disabled={selectedIds.size === 0} className="text-[10px] bg-blue-500/20 text-blue-700 px-2.5 py-1.5 rounded-lg disabled:opacity-30 font-sans font-bold flex items-center gap-1"><MoveRight size={12} /> Mover</button>
                      <button onClick={handleDeleteSelected} disabled={selectedIds.size === 0} className="text-[10px] bg-red-500/20 text-red-600 px-2.5 py-1.5 rounded-lg disabled:opacity-30 font-sans font-bold flex items-center gap-1"><Trash2 size={12} /> Borrar</button>
                      <button onClick={() => { setSelectionMode(false); setSelectedIds(new Set()); }} className="text-calm-muted text-[10px] font-sans px-2">✕</button>
                    </>
                  ) : (
                    <button onClick={() => setSelectionMode(true)} className="flex items-center gap-1.5 bg-calm-sand/60 border border-calm-line px-3 py-2 rounded-xl text-[11px] font-sans font-bold hover:bg-calm-sand transition-colors">
                      <CheckSquare size={13} /> Selección
                    </button>
                  )}
                </div>
              )}
            </div>

            {filteredPhotos.length === 0 ? (
              <div className="text-center py-20">
                <ImageIcon size={32} className="text-calm-muted mx-auto mb-3" />
                <p className="text-calm-muted font-sans text-[13px]">El álbum está vacío.</p>
              </div>
            ) : (
              <PhotoGrid
                photos={filteredPhotos}
                selectionMode={selectionMode}
                selectedIds={selectedIds}
                onToggle={toggleSelection}
                onOpenLightbox={setLightboxItem}
              />
            )}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadForm && (
        <ModalOverlay onClose={() => setShowUploadForm(false)}>
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-calm-ink text-[20px]">Subir Archivos</h3>
            <input type="file" accept="image/*,video/*" multiple onChange={e => setSelectedFiles(Array.from(e.target.files))} className="w-full text-[13px] text-calm-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-calm-sage/20 file:text-calm-sage hover:file:bg-calm-sage/30 cursor-pointer" />
            {selectedFiles.length > 0 && <p className="text-[11px] text-calm-sage">{selectedFiles.length} archivo(s)</p>}
            <input list="cats" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Álbum (Ej: Retiro Jóvenes)" className="w-full px-4 py-3 font-sans text-[13px] text-calm-ink bg-calm-sand/60 border border-calm-line rounded-xl focus:outline-none focus:border-calm-sage" />
            <datalist id="cats">{albumNames.map(c => <option key={c} value={c} />)}</datalist>
            <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título (Opcional)" className="w-full px-4 py-3 font-serif text-[14px] text-calm-ink bg-calm-sand/60 border border-calm-line rounded-xl focus:outline-none focus:border-calm-sage" />
            <button onClick={handleUpload} disabled={uploading || selectedFiles.length === 0 || !formData.category} className="w-full py-3.5 rounded-xl bg-calm-sage text-calm-paper font-sans font-bold text-[14px] shadow-gold disabled:opacity-40 flex items-center justify-center gap-2">
              {uploading ? <div className="w-4 h-4 border-2 border-calm-paper border-t-transparent rounded-full animate-spin" /> : "Subir"}
            </button>
          </div>
        </ModalOverlay>
      )}

      {/* Generate Modal */}
      {showGenerateForm && (
        <ModalOverlay onClose={() => setShowGenerateForm(false)}>
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-calm-ink text-[20px] flex items-center gap-2"><Wand2 size={20} className="text-violet-400" /> Generar con IA</h3>
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe la imagen..." rows={4} className="w-full px-4 py-3 font-serif text-[14px] text-calm-ink bg-calm-sand/60 border border-calm-line rounded-xl focus:outline-none focus:border-violet-400 resize-none" />
            <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título" className="w-full px-4 py-3 font-serif text-[14px] text-calm-ink bg-calm-sand/60 border border-calm-line rounded-xl focus:outline-none focus:border-violet-400" />
            <input list="cats" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Álbum" className="w-full px-4 py-3 font-sans text-[13px] text-calm-ink bg-calm-sand/60 border border-calm-line rounded-xl focus:outline-none focus:border-violet-400" />
            <button onClick={handleGenerate} disabled={generating || !prompt} className="w-full py-3.5 rounded-xl bg-violet-500 text-on-primary font-sans font-bold text-[14px] disabled:opacity-40 flex items-center justify-center gap-2">
              {generating ? <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" /> : "Generar"}
            </button>
          </div>
        </ModalOverlay>
      )}

      {/* Move Modal */}
      {showMoveModal && (
        <ModalOverlay onClose={() => setShowMoveModal(false)}>
          <h3 className="font-serif font-bold text-[20px] mb-4">Mover {selectedIds.size} fotos a:</h3>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {albumNames.filter(n => n !== activeAlbum).map(name => (
              <button key={name} onClick={() => handleMoveSelected(name)} className="w-full text-left px-4 py-3 rounded-xl bg-calm-sand/60 hover:bg-calm-sage/20 hover:text-calm-sage font-sans text-[14px] transition-colors">
                {name}
              </button>
            ))}
            <div className="mt-4 pt-4 border-t border-calm-line">
              <p className="text-[12px] text-calm-muted mb-2">Nuevo álbum:</p>
              <div className="flex gap-2">
                <input type="text" id="newAlbumMove" placeholder="Nombre" className="flex-1 px-4 py-2.5 bg-calm-sand/60 border border-calm-line rounded-xl text-sm focus:outline-none focus:border-calm-sage" onKeyDown={e => { if (e.key === 'Enter' && e.target.value) handleMoveSelected(e.target.value); }} />
                <button onClick={() => { const val = document.getElementById('newAlbumMove').value; if (val) handleMoveSelected(val); }} className="bg-calm-sage text-calm-paper px-4 rounded-xl font-bold text-[13px]">Ir</button>
              </div>
            </div>
          </div>
        </ModalOverlay>
      )}

      {/* Lightbox with navigation */}
      {lightboxItem && (
        <GalleryLightbox
          item={lightboxItem}
          items={filteredPhotos.length > 0 ? filteredPhotos : photos}
          onClose={() => setLightboxItem(null)}
        />
      )}

    </div>
  );
}

function ModalOverlay({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-calm-paper text-calm-ink border border-calm-line rounded-3xl p-6 max-w-[480px] w-full shadow-2xl animate-[fadeIn_0.2s_ease-out]" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-calm-sand text-calm-muted"><X size={16} /></button>
        {children}
      </div>
    </div>
  );
}