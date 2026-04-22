import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { Edit2, Save, X, Upload } from 'lucide-react';
import AiImageGenerator from './AiImageGenerator';
import ImagePositionEditor from './admin/ImagePositionEditor';
import { motion } from 'framer-motion';

export default function EditableHeader({ 
  pageId, 
  defaultTitle, 
  defaultSubtitle, 
  defaultImage, 
  defaultTag,
  icon: Icon
}) {
  const { user } = useAuth();
  const isAdmin = ['admin', 'super_admin', 'master_admin'].includes(user?.role);
  const [data, setData] = useState({
    title: defaultTitle,
    subtitle: defaultSubtitle,
    tag: defaultTag,
    image_url: defaultImage,
    image_position_x: 50,
    image_position_y: 30,
    image_scale: 100,
  });
  const [dbRecord, setDbRecord] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(data);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: pageId }).then(res => {
      if (res.length > 0) {
        setDbRecord(res[0]);
        setData({
          title: res[0].title || defaultTitle,
          subtitle: res[0].subtitle || defaultSubtitle,
          tag: res[0].tag || defaultTag,
          image_url: res[0].image_url || defaultImage,
          image_position_x: res[0].image_position_x ?? 50,
          image_position_y: res[0].image_position_y ?? 30,
          image_scale: res[0].image_scale ?? 100,
        });
      }
    }).catch(() => {});
  }, [pageId, defaultTitle, defaultSubtitle, defaultTag, defaultImage]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, page_id: pageId, image_position_x: form.image_position_x ?? 50, image_position_y: form.image_position_y ?? 30, image_scale: form.image_scale ?? 100 };
      if (dbRecord) {
        const up = await base44.entities.PageSetting.update(dbRecord.id, payload);
        setDbRecord(up);
      } else {
        const created = await base44.entities.PageSetting.create(payload);
        setDbRecord(created);
      }
      setData(form);
      setEditing(false);
    } catch (e) {
      alert("Error guardando cambios");
    }
    setSaving(false);
  };

  return (
    <>
      <div className="absolute inset-0">
        <img src={data.image_url} alt="" className="w-full h-full object-cover opacity-40 mix-blend-luminosity"
          style={{ objectPosition: `${data.image_position_x}% ${data.image_position_y}%`, transform: data.image_scale > 100 ? `scale(${data.image_scale / 100})` : undefined, transformOrigin: `${data.image_position_x}% ${data.image_position_y}%` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
      </div>
      
      {isAdmin && (
        <button 
          onClick={() => { setForm(data); setEditing(true); }}
          className="absolute top-24 right-4 md:right-8 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white font-sans text-[12px] font-bold flex items-center gap-2 transition-colors"
        >
          <Edit2 size={14} /> Editar Encabezado
        </button>
      )}

      <div className="relative z-10 max-w-[800px] mx-auto mt-2 lg:mt-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          {data.tag && (
            <span className="inline-flex items-center justify-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-1.5 lg:py-2 rounded-full mb-3 lg:mb-5 shadow-lg backdrop-blur">
              {Icon && <Icon size={14} />} {data.tag}
            </span>
          )}
          <h1 className="font-serif font-black text-white mb-2 lg:mb-4" style={{ fontSize: "clamp(28px,7vw,72px)", lineHeight: 1 }}>{data.title}</h1>
          <div className="w-10 lg:w-12 h-1 bg-ndfm-gold mx-auto mb-3 lg:mb-6 rounded-full" />
          <p className="font-serif text-white/70 text-[15px] md:text-[20px] leading-relaxed max-w-[700px] mx-auto">{data.subtitle}</p>
        </motion.div>
      </div>

      {editing && isAdmin && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[500px] text-left">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-serif font-bold text-[20px] text-white">Editar Encabezado</h3>
              <button onClick={() => setEditing(false)} className="text-white/50 hover:text-white"><X size={20}/></button>
            </div>
            
            <div className="space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar pr-2">
              <div>
                <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Imagen de Fondo</label>
                {form.image_url && <img src={form.image_url} className="w-full h-32 object-cover rounded-xl mb-3 border border-white/10" />}
                <label className="flex items-center justify-center gap-2 w-full bg-black/40 border border-white/20 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
                  {saving ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin"/> : <><Upload size={16} className="text-ndfm-gold"/> <span className="font-sans text-[13px] font-bold text-white">Subir Nueva Imagen</span></>}
                  <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0];
                    if(!file) return;
                    setSaving(true);
                    try {
                      const { file_url } = await base44.integrations.Core.UploadFile({file});
                      setForm({...form, image_url: file_url});
                    } catch(err){
                      alert("Error subiendo imagen");
                    }
                    setSaving(false);
                  }}/>
                </label>
                <AiImageGenerator onImageGenerated={(url) => setForm({...form, image_url: url})} contextHint="page header background image" />
              </div>

              {/* Image Position Sliders */}
              <ImagePositionEditor
                imageUrl={form.image_url}
                posX={form.image_position_x ?? 50}
                posY={form.image_position_y ?? 30}
                scale={form.image_scale ?? 100}
                onChange={({ posX, posY, scale }) => setForm({ ...form, image_position_x: posX, image_position_y: posY, image_scale: scale })}
              />

              <div>
                <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Etiqueta (Tag)</label>
                <input value={form.tag} onChange={e=>setForm({...form, tag: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[14px] text-white focus:border-ndfm-gold outline-none" />
              </div>
              
              <div>
                <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Título</label>
                <input value={form.title} onChange={e=>setForm({...form, title: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[16px] font-serif font-bold text-white focus:border-ndfm-gold outline-none" />
              </div>

              <div>
                <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Subtítulo</label>
                <textarea rows={3} value={form.subtitle} onChange={e=>setForm({...form, subtitle: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[14px] text-white focus:border-ndfm-gold outline-none resize-none" />
              </div>
            </div>

            <button onClick={handleSave} disabled={saving} className="w-full mt-6 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-xl hover:bg-ndfm-gold-light transition-all flex items-center justify-center gap-2 shadow-gold">
              {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin"/> : <><Save size={16}/> Guardar Cambios</>}
            </button>
          </div>
        </div>
      )}
    </>
  );
}