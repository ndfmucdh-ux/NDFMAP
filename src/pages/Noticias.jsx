import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { useState, useEffect } from "react";
import { Newspaper, ChevronRight, Edit, Trash2, Plus, X, Globe, Zap, Image as ImageIcon, ArrowRight, Upload, Sparkles } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import PullToRefresh from "../components/PullToRefresh";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Noticias() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [noticias, setNoticias] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", category: "General", excerpt: "", content: "", date: "", image_url: "" });
  const [saving, setSaving] = useState(false);
  const [readingArticle, setReadingArticle] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadData = () => {
    base44.entities.Noticia.list("-created_date", 50).then(data => {
      setNoticias(data);
    }).catch(() => setNoticias([]));
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if (!formData.title) return;
    setSaving(true);
    try {
      if (formData.id) await base44.entities.Noticia.update(formData.id, formData);
      else await base44.entities.Noticia.create(formData);
      setShowForm(false);
      setFormData({ id: undefined, title: "", category: "General", excerpt: "", content: "", date: "", image_url: "" });
      loadData();
      toast.success(formData.id ? "Noticia actualizada." : "Noticia publicada.");
    } catch(e) {
      console.error(e);
      toast.error("Error al guardar la noticia. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const handleEdit = (e, n) => {
    e.stopPropagation();
    setFormData({ ...n });
    setShowForm(true);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar esta noticia?")) return;
    try {
      await base44.entities.Noticia.delete(id);
      loadData();
      toast.success("Noticia eliminada.");
    } catch(err) {
      console.error(err);
      toast.error("No se pudo eliminar. Intenta de nuevo.");
    }
  };

  const featured = noticias.length > 0 ? noticias[0] : null;
  const rest = noticias.length > 1 ? noticias.slice(1) : [];

  return (
    <div className="bg-ndfm-dark min-h-screen font-serif text-white">
      <Nav />
      <MobileHeader title="Noticias" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="noticias-anuncios"
          icon={Globe}
          defaultTag="ACTUALIDAD"
          defaultTitle="Noticias y Anuncios"
          defaultSubtitle="Mantente informado sobre lo último que está sucediendo en nuestra comunidad y en la obra del Padre."
          defaultImage="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all mx-auto">
                <Plus size={14} /> Redactar Noticia
              </button>
            )}
        </div>
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="noticias"
          questTitle="Informado Hoy"
          questDescription="Lee una noticia y compártela con alguien de la comunidad"
          xpReward={15}
        />
      </div>
      <PullToRefresh onRefresh={async () => { loadData(); }}>
      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto min-h-[400px]">
        {noticias.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl">
            <Newspaper size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">No hay noticias disponibles en este momento.</p>
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* Featured Article */}
            {featured && (
              <motion.div initial={{ opacity: 0, y: 28, scale: 0.98 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl overflow-hidden group hover:border-ndfm-gold/50 transition-all duration-500 hover:shadow-[0_20px_60px_rgba(209,171,92,0.15)] cursor-pointer grid lg:grid-cols-2 items-center">
                {isAdmin && (
                  <div className="absolute top-4 right-4 z-20 flex gap-2">
                    <button onClick={(e) => handleEdit(e, featured)} className="p-2.5 bg-white/80 rounded-full text-black hover:bg-white transition-colors shadow-lg"><Edit size={14}/></button>
                    <button onClick={(e) => handleDelete(e, featured.id)} className="p-2.5 bg-red-500/80 rounded-full text-white hover:bg-red-500 transition-colors shadow-lg"><Trash2 size={14}/></button>
                  </div>
                )}
                <div className="relative h-[300px] lg:h-full w-full overflow-hidden">
                  {featured.image_url ? (
                    <img src={featured.image_url} alt={featured.title} loading="lazy" decoding="async" className="w-full h-full object-cover" style={{ backgroundColor: '#171411' }} />
                  ) : (
                    <div className="w-full h-full bg-[#1A1714] flex items-center justify-center"><ImageIcon size={48} className="text-white/10" /></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1714] to-transparent lg:hidden" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#1A1714] to-transparent hidden lg:block" />
                </div>
                <div className="p-8 lg:p-12 relative z-10 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">{featured.category || 'General'}</span>
                    <span className="font-sans text-[12px] text-white/50">{featured.date || new Date(featured.created_date).toLocaleDateString()}</span>
                  </div>
                  <h2 className="font-serif font-black text-white text-[28px] lg:text-[36px] mb-4 leading-tight group-hover:text-ndfm-gold transition-colors">{featured.title}</h2>
                  <p className="font-serif text-white/60 text-[16px] leading-relaxed mb-6 line-clamp-3">
                    {featured.excerpt || featured.content}
                  </p>
                  <button onClick={(e) => { e.stopPropagation(); setReadingArticle(featured); }} className="flex items-center gap-2 font-sans text-[13px] font-bold text-ndfm-gold bg-ndfm-gold/10 hover:bg-ndfm-gold hover:text-ndfm-dark px-6 py-3 rounded-full transition-all w-fit">
                    Leer Historia Completa <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Other Articles */}
            {rest.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {rest.map((n, i) => (
                  <motion.div initial={{ opacity: 0, y: 28, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: i * 0.06, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }} key={n.id} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl overflow-hidden group hover:border-[rgba(209,171,92,0.4)] transition-all duration-500 cursor-pointer shadow-lg hover:shadow-[0_16px_48px_rgba(209,171,92,0.12)] hover:-translate-y-1 flex flex-col">
                    {isAdmin && (
                      <div className="absolute top-3 right-3 z-10 flex gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => handleEdit(e, n)} className="p-2 bg-white/90 rounded-full text-black hover:bg-white shadow"><Edit size={12}/></button>
                        <button onClick={(e) => handleDelete(e, n.id)} className="p-2 bg-red-500/90 rounded-full text-white hover:bg-red-500 shadow"><Trash2 size={12}/></button>
                      </div>
                    )}
                    <div className="relative h-[220px] overflow-hidden shrink-0">
                      {n.image_url ? (
                        <img src={n.image_url} alt={n.title} loading="lazy" decoding="async" className="w-full h-full object-cover" style={{ backgroundColor: '#171411' }} />
                      ) : (
                        <div className="w-full h-full bg-[#1A1714] flex items-center justify-center"><ImageIcon size={32} className="text-white/10" /></div>
                      )}
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className="bg-black/60 backdrop-blur border border-white/10 text-white font-sans text-[10px] font-bold tracking-wider px-3 py-1 rounded-full uppercase">
                          {n.category || 'Noticia'}
                        </span>
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="font-sans text-[11px] text-ndfm-gold/80 mb-2 block">{n.date || new Date(n.created_date).toLocaleDateString()}</span>
                        <h3 className="font-serif font-bold text-white text-[18px] mb-3 leading-tight group-hover:text-ndfm-gold transition-colors">{n.title}</h3>
                        <p className="font-serif text-white/50 text-[14px] leading-relaxed mb-6 line-clamp-3">
                          {n.excerpt || n.content}
                        </p>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); setReadingArticle(n); }} className="flex items-center gap-1 font-sans text-[12px] font-bold text-ndfm-gold hover:text-ndfm-gold-light transition-colors mt-auto">
                        Leer artículo <ArrowRight size={14} className="ml-1" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

          </div>
        )}
      </div>

      </PullToRefresh>
      {/* Reading Modal */}
      {readingArticle && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.9)] flex items-start justify-center overflow-y-auto backdrop-blur-sm" onClick={() => setReadingArticle(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl max-w-[700px] w-full my-8 mx-4 shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            {readingArticle.image_url && (
              <div className="relative h-[250px] overflow-hidden">
                <img src={readingArticle.image_url} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
                <button onClick={() => setReadingArticle(null)} className="absolute top-4 right-4 p-2.5 bg-black/60 backdrop-blur rounded-full text-white hover:bg-black/80"><X size={18}/></button>
              </div>
            )}
            <div className="p-8 md:p-10">
              {!readingArticle.image_url && (
                <div className="flex justify-end mb-4"><button onClick={() => setReadingArticle(null)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button></div>
              )}
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">{readingArticle.category || 'General'}</span>
                <span className="font-sans text-[12px] text-white/50">{readingArticle.date || new Date(readingArticle.created_date).toLocaleDateString()}</span>
              </div>
              <h2 className="font-serif font-black text-white text-[28px] md:text-[34px] mb-6 leading-tight">{readingArticle.title}</h2>
              <div className="devocional-clase-content">
                <ReactMarkdown>{readingArticle.content || readingArticle.excerpt || ''}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[600px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[22px] flex items-center gap-2"><Zap className="text-ndfm-gold"/> {formData.id ? "Editar Noticia" : "Publicar Noticia"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-1">Título Principal</label>
                <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Ej: Nueva Serie 'El Rey y su Reino'" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-serif text-[15px] outline-none focus:border-ndfm-gold transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-[11px] text-white/50 mb-1">Categoría</label>
                  <input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="Ej: Eventos, Comunidad..." className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold transition-colors" />
                </div>
                <div>
                  <label className="block font-sans text-[11px] text-white/50 mb-1">Fecha a mostrar</label>
                  <input value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} placeholder="Ej: 15 Abr 2026" className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold transition-colors" />
                </div>
              </div>
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-1">Resumen (preview en tarjeta)</label>
                <textarea value={formData.excerpt} onChange={e => setFormData({ ...formData, excerpt: e.target.value })} placeholder="Breve resumen para la tarjeta..." rows={2} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-serif text-[14px] outline-none focus:border-ndfm-gold transition-colors resize-none leading-relaxed" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-sans text-[11px] text-white/50">Contenido Completo (Markdown)</label>
                  <button type="button" onClick={async () => {
                    if (!formData.title) { toast.error("Escribe un título primero."); return; }
                    setAiLoading(true);
                    const res = await base44.integrations.Core.InvokeLLM({
                      prompt: `Escribe un artículo/noticia completo en español para la iglesia Nación de Fe Michigan sobre "${formData.title}" en formato Markdown. Usa ### para secciones, **negrita** para cosas importantes, > para citas, listas con -, emojis relevantes. El tono es pastoral, inspirador y profesional. 4-6 párrafos.`,
                    });
                    setFormData(f => ({ ...f, content: typeof res === 'string' ? res : (res.content || '') }));
                    setAiLoading(false);
                  }} disabled={aiLoading} className="flex items-center gap-1 font-sans text-[10px] font-bold text-ndfm-gold hover:text-ndfm-gold-light disabled:opacity-50">
                    {aiLoading ? <div className="w-3 h-3 border border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <Sparkles size={12} />} Generar con IA
                  </button>
                </div>
                <textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} placeholder="### Sección&#10;Contenido del artículo en Markdown..." rows={6} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white font-mono text-[12px] outline-none focus:border-ndfm-gold transition-colors resize-y leading-relaxed" />
              </div>
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-1">O sube un documento</label>
                <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5">
                  <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white">Subir Documento</span>
                  <input type="file" className="hidden" accept=".pdf,.docx,.doc,.txt,.csv,.xlsx" onChange={async (e) => {
                    const file = e.target.files[0]; if (!file) return;
                    setSaving(true);
                    try {
                      const { file_url } = await base44.integrations.Core.UploadFile({ file });
                      const extracted = await base44.integrations.Core.ExtractDataFromUploadedFile({
                        file_url,
                        json_schema: { type: "object", properties: { title: { type: "string" }, content: { type: "string" } } }
                      });
                      if (extracted?.output) {
                        setFormData(f => ({ ...f, content: extracted.output.content || '', title: f.title || extracted.output.title || '' }));
                      }
                    } catch(err) {
                      toast.error("Error procesando documento. Intenta otro formato.");
                    }
                    setSaving(false);
                  }} />
                </label>
              </div>
              
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-1">Imagen de Portada (Opcional)</label>
                <div className="flex gap-2">
                  <input type="file" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    setSaving(true);
                    try {
                      const { file_url } = await base44.integrations.Core.UploadFile({ file });
                      setFormData({...formData, image_url: file_url});
                    } catch(err) { console.error(err); toast.error("Error al subir la imagen."); }
                    setSaving(false);
                  }} className="w-full text-[12px] text-white/70 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-[11px] file:font-sans file:font-bold file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer bg-black/40 border border-white/10 rounded-xl" />
                </div>
                {formData.image_url && <img src={formData.image_url} alt="Previa" className="mt-3 h-24 rounded-lg object-cover border border-white/10" />}
                <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image_url: url})} contextHint="news article cover image" />
              </div>
              
              <button onClick={handleSave} disabled={saving || !formData.title} className="w-full py-4 mt-6 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] hover:bg-ndfm-gold-light disabled:opacity-40 transition-all shadow-gold flex justify-center items-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : "Publicar Noticia"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}