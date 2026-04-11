import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, X, Heart, Shield, Users, Edit, Trash2, ArrowRight } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function MinisteriosHub() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [ministerios, setMinisterios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", desc: "", href: "", image_url: "" });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const data = await base44.entities.Ministerio.list("-created_date", 50);
      setMinisterios(data);
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if (!formData.name || !formData.href) return;
    setSaving(true);
    try {
      if (formData.id) {
        await base44.entities.Ministerio.update(formData.id, formData);
      } else {
        await base44.entities.Ministerio.create(formData);
      }
      setShowForm(false);
      setFormData({ id: undefined, name: "", desc: "", href: "", image_url: "" });
      loadData();
    } catch(e) {}
    setSaving(false);
  };

  const handleEdit = (e, m) => {
    e.preventDefault();
    e.stopPropagation();
    setFormData({
      id: m.id,
      name: m.name || "",
      desc: m.description || m.desc || "",
      href: m.href || "",
      image_url: m.image_url || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("¿Eliminar este ministerio de la lista principal?")) return;
    await base44.entities.Ministerio.delete(id);
    loadData();
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Ministerios" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="ministerios-hub"
          icon={Heart}
          defaultTag="DEPARTAMENTOS"
          defaultTitle="Hub de Ministerios"
          defaultSubtitle="Cada ministerio es un espacio donde encontrarás familia, propósito y crecimiento espiritual integral."
          defaultImage="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                <Plus size={14} /> Añadir Ministerio
              </button>
            )}
        </div>
      </div>

      <div className="py-20 px-6 lg:px-20 relative z-20 -mt-10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Static Mentor Ministry Card */}
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <Link to="/ministerio-mentores" className="relative flex flex-col h-full bg-ndfm-surface border border-[rgba(209,171,92,0.4)] rounded-[2rem] overflow-hidden group hover:shadow-[0_20px_50px_rgba(209,171,92,0.15)] transition-all duration-500">
              {isAdmin && (
                <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center text-ndfm-dark text-[10px] font-bold" title="Tarjeta estática">✦</span>
                </div>
              )}
              <div className="relative h-[220px] overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=700&q=80" alt="Mentoría" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-[rgba(15,13,11,0.4)] to-[rgba(15,13,11,0.2)]" />
                <div className="absolute bottom-5 left-6 w-14 h-14 rounded-2xl bg-ndfm-gold border border-ndfm-gold/30 flex items-center justify-center shadow-lg shadow-gold">
                  <Heart size={24} className="text-ndfm-dark" />
                </div>
              </div>
              <div className="p-8 flex flex-col flex-1">
                <span className="font-sans font-bold text-ndfm-gold text-[10px] uppercase tracking-wider mb-2 block">NUEVO MINISTERIO</span>
                <h3 className="font-serif font-bold text-white text-[22px] mb-3 group-hover:text-ndfm-gold transition-colors">Ministerio de Mentores</h3>
                <p className="font-sans text-white/60 text-[14px] leading-relaxed mb-6 flex-1">Acompañamiento personal para nuevos creyentes y líderes. Conéctate uno a uno.</p>
                <div className="flex items-center gap-2 font-sans text-[13px] font-bold text-ndfm-gold mt-auto group-hover:translate-x-2 transition-transform">
                  Ver Mentores <ArrowRight size={14} />
                </div>
              </div>
            </Link>
          </motion.div>

          {ministerios.map((m, i) => (
            <motion.div key={m.id || i} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + (i * 0.1) }}>
              <Link to={m.href} className="relative flex flex-col h-full bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2rem] overflow-hidden group hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500">
                {isAdmin && (
                  <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => handleEdit(e, m)} className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-ndfm-dark hover:bg-white transition-colors">
                      <Edit size={14} />
                    </button>
                    <button onClick={(e) => handleDelete(e, m.id)} className="w-8 h-8 rounded-full bg-red-500/80 flex items-center justify-center text-white hover:bg-red-500 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
                <div className="relative h-[220px] overflow-hidden shrink-0">
                  <img src={m.image_url || "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80"} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-[rgba(15,13,11,0.4)] to-[rgba(15,13,11,0.2)]" />
                  <div className="absolute bottom-5 left-6 w-14 h-14 rounded-2xl bg-ndfm-gold/20 backdrop-blur-md border border-ndfm-gold/30 flex items-center justify-center group-hover:bg-ndfm-gold transition-colors shadow-lg">
                    <Users size={24} className="text-ndfm-gold group-hover:text-ndfm-dark transition-colors" />
                  </div>
                </div>
                <div className="p-8 flex flex-col flex-1">
                  <h3 className="font-serif font-bold text-white text-[22px] mb-3 group-hover:text-ndfm-gold transition-colors">{m.name}</h3>
                  <p className="font-sans text-white/50 text-[14px] leading-relaxed mb-6 flex-1">{m.description || m.desc}</p>
                  <div className="flex items-center gap-2 font-sans text-[13px] font-bold text-ndfm-gold mt-auto group-hover:translate-x-2 transition-transform">
                    Conocer más →
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{formData.id ? "Editar Ministerio" : "Nuevo Ministerio"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Nombre del Ministerio *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif focus:border-ndfm-gold outline-none" />
              <input value={formData.desc} onChange={e => setFormData({ ...formData, desc: e.target.value })} placeholder="Descripción breve" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={formData.href} onChange={e => setFormData({ ...formData, href: e.target.value })} placeholder="Enlace interno (Ej: /superkids) *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              
              <div className="space-y-2">
                <label className="block font-sans text-[12px] text-white/50">Imagen de Fondo (Banner)</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  setSaving(true);
                  try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({...formData, image_url: file_url});
                  } catch (err) { alert("Error subiendo imagen"); }
                  setSaving(false);
                }} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
              </div>
              <input value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} placeholder="O ingresa la URL de la imagen directamente" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image_url: url})} contextHint="ministry banner image" />

              <button onClick={handleSave} disabled={saving || !formData.name || !formData.href} className="w-full py-3.5 mt-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 outline-none transition-all">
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