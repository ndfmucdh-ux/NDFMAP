import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import { Plus, X, Heart, Users, Edit, Trash2 } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import MinistryTile from "../components/ministry/MinistryTile";

export default function MinisteriosHub() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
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

      <div className="py-12 px-4 lg:px-20 relative z-20 -mt-10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {/* Static Mentor Ministry */}
          <MinistryTile
            name="Ministerio de Mentores"
            description="Acompañamiento personal para nuevos creyentes y líderes. Conéctate uno a uno con un mentor espiritual."
            image="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=700&q=80"
            href="/ministerio-mentores"
          />

          {ministerios.map((m) => (
            <MinistryTile
              key={m.id}
              name={m.name}
              description={m.description || m.desc}
              image={m.image_url}
              href={m.href}
              isAdmin={isAdmin}
              onEdit={(e) => handleEdit(e, m)}
              onDelete={(e) => handleDelete(e, m.id)}
            />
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
    </div>
  );
}