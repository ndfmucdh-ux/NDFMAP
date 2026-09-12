import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useState, useEffect } from "react";
import { Play, BookOpen, Plus, Edit, Trash2, X, BellRing } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function SeriesPredicaciones() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", count: 0, year: "", image: "", description: "" });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const data = await base44.entities.SeriePredicacion.list("-created_date", 100);
      setSeries(data);
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if (!formData.title) return;
    setSaving(true);
    try {
      if (formData.id) {
        await base44.entities.SeriePredicacion.update(formData.id, formData);
      } else {
        await base44.entities.SeriePredicacion.create(formData);
      }
      setShowForm(false);
      setFormData({ id: undefined, title: "", count: 0, year: "", image: "", description: "" });
      loadData();
    } catch(e) {}
    setSaving(false);
  };

  const handleEdit = (e, s) => {
    e.preventDefault();
    e.stopPropagation();
    setFormData({
      id: s.id,
      title: s.title || "",
      count: s.count || 0,
      year: s.year || "",
      image: s.image || "",
      description: s.description || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("¿Eliminar esta serie?")) return;
    await base44.entities.SeriePredicacion.delete(id);
    loadData();
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="legacy-page-hero relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Series" />
        <EditableHeader 
          pageId="series-predicaciones"
          icon={BookOpen}
          defaultTag="SERIES"
          defaultTitle="Series de Predicaciones"
          defaultSubtitle="Explora colecciones temáticas de mensajes que edifican y transforman."
          defaultImage="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button onClick={() => {
                  if (!user) { alert("Inicia sesión para recibir notificaciones."); return; }
                  if ('Notification' in window) {
                    Notification.requestPermission().then(p => {
                      if (p === 'granted') { base44.auth.updateMe({ push_enabled: true }); alert("Notificaciones Push activadas para nuevas series."); }
                    });
                  }
                }} className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-sans font-bold text-[13px] px-6 py-2.5 rounded-full transition-all w-full sm:w-auto">
                  <BellRing size={14} /> Recibir Alertas
                </button>
                {isAdmin && (
                  <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all w-full sm:w-auto">
                    <Plus size={14} /> Añadir Serie
                  </button>
                )}
            </div>
        </div>
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="series"
          questTitle="Serie del Día"
          questDescription="Escucha un mensaje de una serie y compártelo con alguien"
          xpReward={25}
        />
      </div>
      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full flex justify-center py-20"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div></div>
          ) : series.length === 0 ? (
            <div className="col-span-full text-center py-20">
              <BookOpen size={48} className="mx-auto text-white/20 mb-4" />
              <p className="font-serif text-white/50 text-[18px]">Aún no hay series registradas.</p>
            </div>
          ) : series.map(s => (
            <div key={s.id} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer">
              {isAdmin && (
                <div className="absolute top-4 left-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => handleEdit(e, s)} className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-ndfm-dark hover:bg-white transition-colors"><Edit size={14}/></button>
                  <button onClick={(e) => handleDelete(e, s.id)} className="w-8 h-8 rounded-full bg-red-500/80 flex items-center justify-center text-white hover:bg-red-500 transition-colors"><Trash2 size={14}/></button>
                </div>
              )}
              <div className="relative h-[200px] overflow-hidden">
                <img src={s.image || "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80"} alt={s.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.5)]" />
                <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] font-bold px-2.5 py-1 rounded-full">
                  <BookOpen size={10} />{s.count} mensajes
                </div>
              </div>
              <div className="p-5">
                <span className="block font-sans text-[10px] font-bold text-ndfm-gold/60 uppercase tracking-wider mb-1">{s.year}</span>
                <h3 className="font-serif font-bold text-white text-[18px] mb-2">{s.title}</h3>
                <p className="font-serif text-white/50 text-[13px] leading-relaxed mb-4">{s.description}</p>
                <a href={`/mensajes?area=mensajes&serie=${encodeURIComponent(s.title)}`} className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                  <Play size={12} /> Ver Serie
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{formData.id ? "Editar Serie" : "Nueva Serie"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título de la Serie *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif focus:border-ndfm-gold outline-none" />
              
              <div className="grid grid-cols-2 gap-4">
                <input type="number" value={formData.count} onChange={e => setFormData({ ...formData, count: parseInt(e.target.value)||0 })} placeholder="Cantidad de mensajes" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
                <input value={formData.year} onChange={e => setFormData({ ...formData, year: e.target.value })} placeholder="Año (Ej: 2026)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>
              
              <div className="space-y-2">
                <label className="block font-sans text-[12px] text-white/50">Imagen de Portada</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  setSaving(true);
                  try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({...formData, image: file_url});
                  } catch (err) { alert("Error subiendo imagen"); }
                  setSaving(false);
                }} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
              </div>
              <input value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} placeholder="O ingresa la URL de la imagen" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image: url})} contextHint="sermon series cover image" />
              <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Descripción" rows={3} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />

              <button onClick={handleSave} disabled={saving || !formData.title} className="w-full py-3.5 mt-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 outline-none transition-all">
                {saving ? "Procesando..." : "Guardar Cambios"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}