import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { Play, Plus, Trash2, Edit2, X } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function Predicadores() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [preachers, setPreachers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ name: "", role: "", bio: "", image: "" });

  const loadData = async () => {
    try {
      const data = await base44.entities.Predicador.list();
      setPreachers(data);
      setLoading(false);
    } catch(e) { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if (!formData.name) return;
    setSaving(true);
    try {
      if (editingId) {
        await base44.entities.Predicador.update(editingId, formData);
      } else {
        await base44.entities.Predicador.create({ ...formData, messages: 0 });
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({ name: "", role: "", bio: "", image: "" });
      loadData();
    } catch(e) { alert("Error guardando predicador"); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este predicador?")) return;
    await base44.entities.Predicador.delete(id);
    loadData();
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setFormData({ name: p.name, role: p.role || "", bio: p.bio || "", image: p.image || "" });
    setShowForm(true);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Predicadores" />
        <EditableHeader 
          pageId="predicadores"
          icon={Play}
          defaultTag="LIDERAZGO"
          defaultTitle="Predicadores"
          defaultSubtitle="Conoce a los líderes que comparten la Palabra en NDFM."
          defaultImage="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            {isAdmin && (
              <button onClick={() => { setEditingId(null); setFormData({ name: "", role: "", bio: "", image: "" }); setShowForm(true); }} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light mx-auto transition-all">
                <Plus size={14} /> Añadir Predicador
              </button>
            )}
        </div>
      </div>
      
      <div className="py-16 px-6 lg:px-20 max-w-[1100px] mx-auto min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : preachers.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl max-w-[800px] mx-auto">
             <p className="font-serif text-white/50 text-[18px]">No hay predicadores registrados.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {preachers.map(p => (
              <div key={p.id} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden text-center group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300 shadow-lg">
                {isAdmin && (
                  <div className="absolute top-2 right-2 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(p)} className="bg-white/10 hover:bg-ndfm-gold text-white hover:text-ndfm-dark p-2 rounded-full backdrop-blur-sm transition-colors"><Edit2 size={12} /></button>
                    <button onClick={() => handleDelete(p.id)} className="bg-red-500/80 hover:bg-red-500 text-white p-2 rounded-full transition-colors"><Trash2 size={12} /></button>
                  </div>
                )}
                <div className="relative h-[240px] overflow-hidden">
                  <img src={p.image || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80"} alt={p.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
                </div>
                <div className="p-6 pt-2">
                  <h3 className="font-serif font-bold text-white text-[20px] mb-1">{p.name}</h3>
                  <p className="font-sans text-ndfm-gold text-[12px] font-bold tracking-wide uppercase mb-3">{p.role || 'Predicador'}</p>
                  <p className="font-serif text-white/60 text-[13px] leading-relaxed mb-4 line-clamp-3">{p.bio}</p>
                  <a href="/blog-predicaciones" className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-white/40 hover:text-ndfm-gold transition-colors">
                    <Play size={12} /> {p.messages || 0} mensajes
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{editingId ? "Editar Predicador" : "Añadir Predicador"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Nombre completo *" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold text-white">
                <option value="">Selecciona un Ministerio...</option>
                <option value="Apóstol">Apóstol</option>
                <option value="Profeta">Profeta</option>
                <option value="Pastor">Pastor</option>
                <option value="Evangelista">Evangelista</option>
                <option value="Maestro">Maestro</option>
              </select>
              <textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} placeholder="Biografía breve" rows={4} className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white resize-none" />
              
              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="block font-sans text-[12px] text-white/50">Fotografía (Sube una imagen o usa URL)</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  setSaving(true);
                  try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({...formData, image: file_url});
                  } catch (err) { alert("Error subiendo foto"); }
                  setSaving(false);
                }} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
              </div>
              {formData.image && <img src={formData.image} alt="Foto" className="h-24 w-24 rounded-full object-cover border-2 border-ndfm-gold/50 mx-auto" />}
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image: url})} contextHint="professional portrait photo of a church preacher/pastor" />

              <button onClick={handleSave} disabled={saving || !formData.name} className="w-full py-3 mt-4 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
                {saving ? "Guardando..." : "Guardar Perfil"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}