import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { Play, BookOpen, Users, Image, Download, Video, ArrowRight, Plus, X, Edit, Trash2 } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import AiImageGenerator from "../components/AiImageGenerator";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const DEFAULT_SECTIONS = [
  { label: "Blog de Predicaciones", desc: "Los mensajes más recientes de NDFM.", href: "/blog-predicaciones", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80", icon: "Play" },
  { label: "Series de Predicaciones", desc: "Colecciones temáticas de mensajes.", href: "/series-predicaciones", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80", icon: "BookOpen" },
  { label: "Predicadores", desc: "Conoce a los líderes que comparten la Palabra.", href: "/predicadores", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", icon: "Users" },
  { label: "Galería y Media", desc: "Fotos y contenido multimedia de NDFM.", href: "/galeria", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", icon: "Image" },
  { label: "Biblioteca Multimedia", desc: "Cursos, música y material en video interactivo.", href: "/biblioteca", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80", icon: "Video" },
  { label: "Centro de Descargas", desc: "Recursos, guías y materiales de estudio.", href: "/descargas", image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=700&q=80", icon: "Download" },
];

const ICON_MAP = { Play, BookOpen, Users, Image, Video, Download };

export default function MensajesHub() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ label: "", desc: "", href: "", image: "" });
  const [editIdx, setEditIdx] = useState(null);
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [saving, setSaving] = useState(false);

  // Persist custom sections in PageSetting
  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: "mensajes-hub-sections" }, "-created_date", 1).then(res => {
      if (res.length > 0 && res[0].subtitle) {
        try { const parsed = JSON.parse(res[0].subtitle); if (Array.isArray(parsed) && parsed.length > 0) setSections(parsed); } catch {}
      }
    }).catch(() => {});
  }, []);

  const saveSections = async (newSections) => {
    setSections(newSections);
    const existing = await base44.entities.PageSetting.filter({ page_id: "mensajes-hub-sections" }, "-created_date", 1);
    const payload = { page_id: "mensajes-hub-sections", subtitle: JSON.stringify(newSections) };
    if (existing.length > 0) await base44.entities.PageSetting.update(existing[0].id, payload);
    else await base44.entities.PageSetting.create(payload);
  };

  const handleSave = async () => {
    if (!formData.label || !formData.href) return;
    setSaving(true);
    const newSections = [...sections];
    if (editIdx !== null) { newSections[editIdx] = formData; } else { newSections.push(formData); }
    await saveSections(newSections);
    setShowForm(false); setFormData({ label: "", desc: "", href: "", image: "" }); setEditIdx(null);
    setSaving(false);
  };

  const handleEdit = (e, i) => { e.preventDefault(); e.stopPropagation(); setEditIdx(i); setFormData(sections[i]); setShowForm(true); };
  const handleDelete = async (e, i) => { e.preventDefault(); e.stopPropagation(); if (!confirm("¿Eliminar esta sección?")) return; const newSections = sections.filter((_,idx) => idx !== i); await saveSections(newSections); };
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Mensajes" />
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="mensajes-hub"
          icon={Play}
          defaultTag="EDIFICACIÓN Y ENSEÑANZA"
          defaultTitle="Hub de Mensajes"
          defaultSubtitle="Accede a toda la enseñanza, cursos y contenido multimedia de Nación de Fe Michigan."
          defaultImage="https://images.unsplash.com/photo-1438283173091-5dbf5c5a3206?w=1600&q=80"
        />
        {isAdmin && (
          <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              <Plus size={14} /> Añadir Sección
            </button>
          </div>
        )}
      </div>

      <div className="py-20 px-6 lg:px-20 relative z-20 -mt-10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sections.map((s, i) => {
            const Icon = ICON_MAP[s.icon] || Play;
            return (
              <motion.div key={s.label + i} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + (i * 0.1) }}>
                <Link to={s.href} className="relative flex flex-col h-full bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2rem] overflow-hidden group hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500">
                  {isAdmin && (
                    <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => handleEdit(e, i)} className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-ndfm-dark hover:bg-white transition-colors"><Edit size={14} /></button>
                      <button onClick={(e) => handleDelete(e, i)} className="w-8 h-8 rounded-full bg-red-500/80 flex items-center justify-center text-white hover:bg-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  )}
                  <div className="relative h-[220px] overflow-hidden shrink-0">
                    <img src={s.image} alt={s.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-[rgba(15,13,11,0.4)] to-[rgba(15,13,11,0.2)]" />
                    <div className="absolute bottom-5 left-6 w-14 h-14 rounded-2xl bg-ndfm-gold/20 backdrop-blur-md border border-ndfm-gold/30 flex items-center justify-center group-hover:bg-ndfm-gold transition-colors shadow-lg">
                      <Icon size={24} className="text-ndfm-gold group-hover:text-ndfm-dark transition-colors" />
                    </div>
                  </div>
                  <div className="p-8 flex flex-col flex-1">
                    <h3 className="font-serif font-bold text-white text-[22px] mb-3 group-hover:text-ndfm-gold transition-colors">{s.label}</h3>
                    <p className="font-sans text-white/50 text-[14px] leading-relaxed mb-6 flex-1">{s.desc}</p>
                    <div className="flex items-center gap-2 font-sans text-[13px] font-bold text-ndfm-gold mt-auto group-hover:translate-x-2 transition-transform">
                      Acceder al material <ArrowRight size={16} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{editIdx !== null ? "Editar" : "Nueva"} Sección</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={formData.label} onChange={e => setFormData({...formData, label: e.target.value})} placeholder="Nombre de la sección *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif focus:border-ndfm-gold outline-none" />
              <input value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} placeholder="Descripción" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={formData.href} onChange={e => setFormData({...formData, href: e.target.value})} placeholder="Enlace (Ej: /blog-predicaciones) *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="URL de imagen" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files[0]; if (!file) return; setSaving(true); try { const { file_url } = await base44.integrations.Core.UploadFile({ file }); setFormData({...formData, image: file_url}); } catch(err) { alert("Error"); } setSaving(false); }} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image: url})} contextHint="hub section banner image" />
              <button onClick={handleSave} disabled={saving || !formData.label || !formData.href} className="w-full py-3.5 mt-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                {saving ? "Procesando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}