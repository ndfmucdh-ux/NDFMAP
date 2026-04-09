import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play, Plus, X, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function TestimoniosMultimedia() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [videos, setVideos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", persona: "", duracion: "", video_url: "", thumbnail: "" });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const data = await base44.entities.TestimonioVideo.list("-created_date", 50);
      setVideos(data);
    } catch(e) {}
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if(!formData.title || !formData.persona || !formData.video_url) return;
    setSaving(true);
    try {
      await base44.entities.TestimonioVideo.create(formData);
      setShowForm(false);
      setFormData({ title: "", persona: "", duracion: "", video_url: "", thumbnail: "" });
      loadData();
    } catch(e) {
      alert("Error guardando video");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este video?")) return;
    await base44.entities.TestimonioVideo.delete(id);
    loadData();
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">TESTIMONIOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Testimonios en Video</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Historias de vida transformadas por el poder de Dios.</p>
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="mt-6 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light mx-auto transition-all">
                <Plus size={14} /> Añadir Video
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20 min-h-[400px]">
        {videos.length === 0 ? (
          <p className="text-center font-serif text-white/40">Pronto habrán más testimonios disponibles.</p>
        ) : (
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {videos.map(v => (
              <div key={v.id} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300">
                {isAdmin && (
                  <button onClick={() => handleDelete(v.id)} className="absolute top-2 left-2 z-10 p-2 bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                )}
                <a href={v.video_url} target="_blank" rel="noopener noreferrer" className="block relative h-[160px] overflow-hidden cursor-pointer">
                  <img src={v.thumbnail || "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80"} alt={v.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[rgba(15,13,11,0.5)] flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play size={18} className="text-ndfm-dark ml-0.5" />
                    </div>
                  </div>
                  {v.duracion && <span className="absolute bottom-2 right-2 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] px-2 py-0.5 rounded-full">{v.duracion}</span>}
                </a>
                <div className="p-4">
                  <h4 className="font-serif font-bold text-white text-[14px] mb-1">{v.title}</h4>
                  <p className="font-sans text-[11px] text-ndfm-gold">{v.persona}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Añadir Testimonio Video</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título *" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.persona} onChange={e => setFormData({...formData, persona: e.target.value})} placeholder="Nombre de la persona *" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.video_url} onChange={e => setFormData({...formData, video_url: e.target.value})} placeholder="URL del video (YouTube) *" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.thumbnail} onChange={e => setFormData({...formData, thumbnail: e.target.value})} placeholder="URL de la imagen miniatura" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.duracion} onChange={e => setFormData({...formData, duracion: e.target.value})} placeholder="Duración (ej: 5 min)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              
              <button onClick={handleSave} disabled={saving || !formData.title || !formData.persona || !formData.video_url} className="w-full py-3 mt-4 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
                {saving ? "Guardando..." : "Guardar Video"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}