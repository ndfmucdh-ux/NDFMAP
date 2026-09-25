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
import CalmMinistryCard from '@/components/ministry/CalmMinistryCard';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import { MINISTRY_CATALOG, ministryIdentity } from '@/components/ministry/ministryCatalog';
import { isHiddenDestination } from '@/components/navigation/navigationVisibility';
import { useLanguage } from '@/context/LanguageContext';

export default function MinisteriosHub() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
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
        await base44.entities.Ministerio.update(formData.id, { ...formData, description: formData.desc });
      } else {
        await base44.entities.Ministerio.create({ ...formData, description: formData.desc });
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
    <SpaceFrame title="Un lugar para cada etapa." titleEn="A place for every season." eyebrow="Ministerios" eyebrowEn="Ministries" description="Encuentra comunidad, crece en tu fe y descubre cómo puedes servir." descriptionEn="Find community, grow in faith, and discover how you can serve.">
      {isAdmin && <div className="max-w-6xl mx-auto px-5 lg:px-10"><button onClick={() => setShowForm(true)} className="min-h-11 rounded-full px-5 bg-calm-sage text-calm-paper text-sm">{lang === 'en' ? 'Add ministry' : 'Añadir ministerio'}</button></div>}
      <div className="py-8 px-5 lg:px-10 max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 gap-6">
          {MINISTRY_CATALOG.map(m => {
            const record = ministerios.find(item => ministryIdentity(item.href)?.id === m.id);
            return <CalmMinistryCard key={m.id} ministry={{ ...m, description: record?.description || record?.desc || m.description, image: record?.image_url }} onEdit={isAdmin && record ? e => handleEdit(e, { ...record, name: m.name }) : undefined} />;
          })}
          <CalmMinistryCard ministry={{ name: lang === 'en' ? 'Mentorship' : 'Mentoría', href: '/mentoria', heroImage: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1600&q=80', description: 'Acompañamiento personal para tus preguntas, decisiones y crecimiento espiritual.', description_en: 'Personal support for your questions, decisions, and spiritual growth.' }} />
          {ministerios.filter(m => !ministryIdentity(m.href) && !isHiddenDestination(m.href) && !['/mentoria', '/ministerio-mentores'].includes(m.href)).map(m => <CalmMinistryCard key={m.id} ministry={{ ...m, image: m.image_url, description: m.description || m.desc }} onEdit={isAdmin ? e => handleEdit(e, m) : undefined} onDelete={isAdmin ? e => handleDelete(e, m.id) : undefined} />)}
        </div>
        {loading && <p role="status" className="py-5 text-sm text-calm-muted">{t('common.loading')}…</p>}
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
    </SpaceFrame>
  );
}