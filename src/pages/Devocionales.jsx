import Nav from "../components/Nav";

import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BookOpen, Plus, X, Wand2, Bell, Search, Edit2, Save } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import AiImageGenerator from "../components/AiImageGenerator";
import DevocionalCard from "../components/DevocionalCard";
import DevocionalExpandedContent from "../components/DevocionalExpandedContent";
import DevocionalModal from "../components/DevocionalModal";
import CategoryTileEditor from "../components/admin/CategoryTileEditor";
import InsightTriggerButton from "../components/insights/InsightTriggerButton";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/i18n/translations";

export default function Devocionales() {
  const { user } = useAuth();
  const { t, lang, formatNumber } = useLanguage();
  const catLabel = (cat) => localizeCategory(cat, lang);
  const isAdmin = isAdminRole(user);
  const [devocionales, setDevocionales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", reflexion: "", aplicacion: "", categoria: "General", published: true, image_url: "" });
  const [saving, setSaving] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [suscrito, setSuscrito] = useState(false);
  const [suscribing, setSuscribing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [catCustomImages, setCatCustomImages] = useState({});
  const [editingCatTile, setEditingCatTile] = useState(null);
  
  const CATEGORIES = ["Todos", "General", "Fe", "Esperanza", "Liderazgo", "Matrimonios", "Jóvenes", "Propósito", "Sanidad", "In House Ministers"];

  const handleEdit = (d) => {
    setExpandedId(null);
    setFormData({
      id: d.id,
      title: d.title || "",
      subtitulo: d.subtitulo || "",
      dia: d.dia || "",
      fecha: d.fecha || "",
      versiculo: d.versiculo || "",
      reflexion: d.reflexion || "",
      aplicacion: d.aplicacion || "",
      categoria: d.categoria || "General",
      published: d.published ?? true,
      image_url: d.image_url || ""
    });
    setShowForm(true);
  };

  useEffect(() => {
    if (user) {
      base44.entities.SuscripcionDevocional.filter({ user_email: user.email }, "-created_date", 1).then(res => {
        if (res && res.length > 0 && res[0].activa) setSuscrito(true);
      }).catch(() => {});
    }
  }, [user]);

  const handleSubscribe = async () => {
    if (!user) {
      toast.error(t('devotionals.toasts.signIn'));
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setSuscribing(true);
    try {
      const existing = await base44.entities.SuscripcionDevocional.filter({ user_email: user.email }, "-created_date", 1);
      if (existing && existing.length > 0) {
        await base44.entities.SuscripcionDevocional.update(existing[0].id, { activa: !suscrito });
        setSuscrito(!suscrito);
      } else {
        await base44.entities.SuscripcionDevocional.create({
          user_email: user.email,
          frecuencia: "diaria",
          activa: true
        });
        setSuscrito(true);
      }
      
      if (!suscrito && 'Notification' in window) {
        Notification.requestPermission().then(p => {
          if (p === 'granted') base44.auth.updateMe({ push_enabled: true });
        });
      }
      
      toast.success(!suscrito ? t('devotionals.toasts.subscribed') : t('devotionals.toasts.unsubscribed'));
    } catch (e) {
      console.error(e);
      toast.error(t('devotionals.toasts.subscribeError'));
    }
    setSuscribing(false);
  };

  const handleExtractFromDocument = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setExtracting(true);
    let successCount = 0;

    for (const file of files) {
      try {
        let fileText = "";
        const isTextFile = file.name.match(/\.(md|markdown|txt|json|csv|html|rtf)$/i);
        
        let file_url = null;
        if (isTextFile) {
          fileText = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve(ev.target.result);
            reader.onerror = (ev) => reject(ev);
            reader.readAsText(file);
          });
        } else {
          const uploadRes = await base44.integrations.Core.UploadFile({ file });
          file_url = uploadRes.file_url;
        }

        let promptText = `Eres un extractor y redactor de devocionales de inteligencia artificial de nivel experto. El usuario ha subido un documento o archivo de datos. 
TU TAREA ES LEER, ANALIZAR Y RENDERIZAR TODO EL CONTENIDO SIN EXCEPCIÓN. 
REGLAS CRÍTICAS:
1. NO RESUMAS la información. Procesa y renderiza el texto COMPLETO en tu respuesta.
2. Si el documento contiene múltiples idiomas, opciones o secciones extensas, DEBES incluirlas TODAS.
3. Preserva y respeta el formato original (Markdown, RTF, HTML), adaptándolo a HTML semántico y limpio dentro del campo 'reflexion'.
4. Extrae la esencia de forma profesional y formula el devocional siguiendo EXACTAMENTE la estructura JSON.
5. Añade "Action Points" a la aplicación práctica.
IMPORTANTE: Genera la respuesta en el idioma principal del archivo original para evitar auto-traducciones indeseadas del navegador.`;
        
        if (fileText) {
          promptText += `\n\nContenido COMPLETO:\n\n${fileText}`;
        }

        const res = await base44.integrations.Core.InvokeLLM({
          prompt: promptText,
          ...(file_url && { file_urls: [file_url] }),
          model: "gpt_5",
          response_json_schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              subtitulo: { type: "string" },
              dia: { type: "string" },
              versiculo: { type: "string" },
              reflexion: { type: "string", description: "Formato HTML rico." },
              aplicacion: { type: "string", description: "HTML rico con 'Action Points'." },
              categoria: { type: "string", description: "Elige entre: General, Fe, Esperanza, Liderazgo, Matrimonios, Jóvenes, Propósito, Sanidad" },
              prompt_imagen: { type: "string", description: "Prompt for a highly detailed, photorealistic real-life photo or high-quality 3D render representing the devotional. NO abstract blurs. Must be visually striking and professional." }
            },
            required: ["title", "reflexion", "categoria", "prompt_imagen"]
          }
        });

        if (res && res.title && res.reflexion) {
          let generatedImageUrl = "";
          try {
            if (res.prompt_imagen) {
              const imgRes = await base44.integrations.Core.GenerateImage({ prompt: res.prompt_imagen });
              if (imgRes && imgRes.url) generatedImageUrl = imgRes.url;
            }
          } catch (e) {
            console.error("Error imagen", e);
          }
          
          await base44.entities.Devocional.create({
            title: res.title,
            subtitulo: res.subtitulo || "",
            dia: res.dia || "",
            versiculo: res.versiculo || "",
            reflexion: res.reflexion,
            aplicacion: res.aplicacion || "",
            categoria: res.categoria || "General",
            image_url: generatedImageUrl,
            published: true
          });
          successCount++;
        }
      } catch (err) {
        console.error("Error analizando:", err);
      }
    }
    
    if (successCount > 0) {
      toast.success(`Se procesaron y publicaron ${successCount} devocionales con éxito.`);
      loadData();
      setShowForm(false);
    } else {
      toast.error("Hubo un error procesando los archivos.");
    }
    setExtracting(false);
    if (e.target) e.target.value = '';
  };

  const loadData = () => {
    setLoading(true); setLoadError('');
    base44.entities.Devocional.filter(isAdmin ? {} : { published: true }, "-created_date", 200).then(data => {
      setDevocionales(data);
      const params = new URLSearchParams(window.location.search);
      const id = params.get('id');
      if (id) {
        const d = data.find(x => x.id === id);
        if (d) setExpandedId(d.id);
      }
    }).catch(() => setLoadError(true)).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  // Load custom category images from PageSetting
  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: "devocional_cat_images" }, "-created_date", 1).then(res => {
      if (res.length > 0 && res[0].data) {
        try { setCatCustomImages(JSON.parse(res[0].data)); } catch {}
      }
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    if(!formData.title || !formData.reflexion) return;
    setSaving(true);
    try {
      if (formData.id) {
        await base44.entities.Devocional.update(formData.id, formData);
      } else {
        await base44.entities.Devocional.create(formData);
      }
      setShowForm(false);
      setFormData({ id: undefined, title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", reflexion: "", aplicacion: "", categoria: "General", published: true, image_url: "" });
      loadData();
      toast.success(formData.id ? "Devocional actualizado." : "Devocional creado.");
    } catch(e) {
      console.error(e);
      toast.error("Error al guardar el devocional. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este devocional?")) return;
    try {
      await base44.entities.Devocional.delete(id);
      if(expandedId === id) setExpandedId(null);
      loadData();
      toast.success("Devocional eliminado.");
    } catch(e) {
      console.error(e);
      toast.error("No se pudo eliminar. Intenta de nuevo.");
    }
  };

  // Modules for ReactQuill
  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{'list': 'ordered'}, {'list': 'bullet'}],
      ['link'],
      ['clean']
    ],
  };

  // Handle URL param for deep-linked devocional
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id && devocionales.length > 0) {
      const d = devocionales.find(x => x.id === id);
      if (d) setExpandedId(d.id);
    }
  }, [devocionales]);

  return (
    <div className="calm-space bg-calm-bg min-h-screen flex flex-col font-body text-calm-ink">
      <Nav />
      <MobileHeader title="Devocionales" />
      <div className="legacy-page-hero relative mx-auto mt-4 w-[calc(100%-2rem)] max-w-6xl overflow-hidden rounded-3xl bg-calm-slate px-6 py-16 text-center lg:mt-6 lg:py-24 shrink-0">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="devocionales"
          icon={BookOpen}
          defaultTag="DEVOCIONAL"
          defaultTitle="Reflexiones Diarias"
          defaultSubtitle="Conéctate con la palabra y el corazón del Padre en todo momento."
          defaultImage="https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
          <div className="flex justify-center gap-4 flex-wrap">
            <button onClick={handleSubscribe} disabled={suscribing} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors ${suscrito ? 'border border-white/40 text-white' : 'bg-calm-paper text-calm-ink hover:bg-calm-sand'}`}>
              {suscribing ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Bell size={16} />} {suscrito ? `✓ ${t('devotionals.subscribed')}` : t('devotionals.subscribe')}
            </button>
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                <Plus size={16} /> {t('devotionals.add')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Daily Devotional Quest */}
      <div className="embedded-space w-full max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 pt-8">
        <MinistryDailyQuest
          ministryId="devocional"
          questTitle="Reflexión Diaria"
          questTitleEn="Daily Reflection"
          questDescription="Lee el devocional de hoy y comparte tu reflexión"
          questDescriptionEn="Read today’s devotional and share your reflection"
          xpReward={25}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-10">
        {/* Filters and Search */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mb-10">
          <div role="group" aria-label={t('reading.categoriesAria')} className="flex flex-wrap gap-2 justify-center lg:justify-start">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} aria-pressed={activeCategory === cat}
                className={`min-h-11 px-4 rounded-full text-xs font-semibold transition-colors border ${activeCategory === cat ? 'bg-calm-ink text-calm-paper border-calm-ink' : 'bg-calm-paper text-calm-muted border-calm-line hover:border-calm-sage hover:text-calm-ink'}`}>
                {catLabel(cat)}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-auto min-w-[280px]">
            <Search size={16} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} aria-label={t('devotionals.searchLabel')} placeholder={t('devotionals.searchPlaceholder')} className="w-full min-h-11 bg-calm-paper border border-calm-line text-calm-ink placeholder:text-calm-muted rounded-full pl-10 pr-4 text-sm focus:outline-none focus:border-calm-sage" />
          </div>
        </div>

        {/* Devotional Cards — Grouped by Category when "Todos" selected */}
        {loading && <p role="status" className="text-calm-muted py-8">{t('devotionals.loading')}</p>}
        {loadError && <div role="alert" className="py-5">{t('devotionals.loadError')} <button onClick={loadData} className="underline min-h-11">{t('common.retry')}</button></div>}
        {(() => {
          if (loading || loadError) return null;
          const filteredDevos = devocionales.filter(d => {
            const catMatch = activeCategory === "Todos" || (d.categoria || "General") === activeCategory;
            const q = searchQuery.toLowerCase();
            const searchMatch = !searchQuery || (d.title||"").toLowerCase().includes(q) || (d.versiculo||"").toLowerCase().includes(q) || (d.fecha||d.dia||"").toLowerCase().includes(q);
            return catMatch && searchMatch;
          });

          if (filteredDevos.length === 0) {
            return (
              <div className="text-center py-20">
                <BookOpen size={44} strokeWidth={1.25} className="text-calm-muted mx-auto mb-4" />
                <p className="font-heading text-calm-muted text-lg">{t('devotionals.empty')}</p>
              </div>
            );
          }

          // If specific category selected, show flat list
          if (activeCategory !== "Todos") {
            return (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDevos.map(d => (
                  <DevocionalCard key={d.id} d={d} isOpen={false}
                    onToggle={() => setExpandedId(d.id)}
                    isAdmin={isAdmin} onEdit={handleEdit} onDelete={handleDelete} />
                ))}
                {expandedId && <DevocionalModal d={filteredDevos.find(x => x.id === expandedId)} onClose={() => setExpandedId(null)} setQrData={setQrData} />}
              </div>
            );
          }

          // Group by category for "Todos" view
          const groups = {};
          filteredDevos.forEach(d => {
            const cat = d.categoria || "General";
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(d);
          });

          const DEFAULT_CAT_IMAGES = {
            General: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
            Fe: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=700&q=80",
            Esperanza: "https://images.unsplash.com/photo-1445445290350-18a3b86e0b5a?w=700&q=80",
            Liderazgo: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80",
            Matrimonios: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80",
            "Jóvenes": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
            "Propósito": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
            Sanidad: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=700&q=80",
            "In House Ministers": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80",
          };
          const CAT_IMAGES = { ...DEFAULT_CAT_IMAGES, ...catCustomImages };

          // If no category is expanded, show category tiles
          if (!expandedId) {
            return (
              <div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredDevos.map(d => <DevocionalCard key={d.id} d={d} isOpen={false} onToggle={() => setExpandedId(d.id)} isAdmin={isAdmin} onEdit={handleEdit} onDelete={handleDelete} />)}
                </div>
                <h2 className="font-display text-2xl text-calm-ink mt-12 mb-5">{lang === 'en' ? 'Explore by topic' : 'Explorar por tema'}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {Object.entries(groups).map(([cat, items], i) => (
                  <div key={cat} className={`relative rounded-3xl overflow-hidden group border border-calm-line hover:border-calm-sage transition-colors ${i === 0 ? 'col-span-2 h-[240px] md:h-[300px]' : 'h-[200px] md:h-[240px]'}`}>
                    <img src={CAT_IMAGES[cat] || CAT_IMAGES.General} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-calm-ink/85 via-calm-ink/30 to-transparent" />
                    <button type="button" onClick={() => setActiveCategory(cat)} aria-label={t('devotionals.openCategory', { category: catLabel(cat) })} className="absolute inset-0 z-10 text-left p-6 flex flex-col justify-end focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
                      <h3 className="font-heading font-bold text-calm-paper text-2xl md:text-3xl leading-tight">{catLabel(cat)}</h3>
                      <p className="text-xs text-calm-paper/75 mt-1.5">{t('devotionals.count', { count: formatNumber(items.length) })}</p>
                    </button>
                    {isAdmin && (
                      <button aria-label="Editar categoría" className="absolute top-3 right-3 z-20 w-9 h-9 bg-calm-paper/90 rounded-full flex items-center justify-center text-calm-ink hover:text-calm-sage shadow cursor-pointer opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                        onClick={e => { e.stopPropagation(); setEditingCatTile(cat); }}>
                        <Edit2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
                </div>
              </div>
            );
          }

          // If a card is expanded, show the flat list of that card's category
          const expandedDevo = filteredDevos.find(d => d.id === expandedId);
          const expandedCat = expandedDevo?.categoria || "General";
          const catDevos = filteredDevos.filter(d => (d.categoria || "General") === expandedCat);

          return (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {catDevos.map(d => (
                <DevocionalCard key={d.id} d={d} isOpen={false}
                  onToggle={() => setExpandedId(d.id)}
                  isAdmin={isAdmin} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
              {expandedId && <DevocionalModal d={catDevos.find(x => x.id === expandedId)} onClose={() => setExpandedId(null)} setQrData={setQrData} />}
            </div>
          );
        })()}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-6 md:p-8 max-w-[800px] w-full shadow-2xl max-h-[95vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[22px]">Crear Devocional Enriquecido</h3>
              <div className="flex items-center gap-3">
                <label className={`flex items-center gap-2 ${extracting ? 'bg-purple-500/50' : 'bg-purple-500'} hover:bg-purple-400 text-white font-sans font-bold text-[12px] px-4 py-2 rounded-full cursor-pointer transition-colors shadow-lg`}>
                  {extracting ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Wand2 size={14} />}
                  {extracting ? "Analizando..." : "Subida IA (Bulk)"}
                  <input type="file" multiple accept=".txt,.pdf,.docx,.doc,.md,.markdown,.json,.html,.csv,.rtf" onChange={handleExtractFromDocument} disabled={extracting} className="hidden" />
                </label>
                <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
              </div>
            </div>
            <div className="space-y-5">
              <div className="bg-black/20 rounded-2xl p-6 border border-white/5 text-center">
                <label className="block font-sans text-[12px] text-white/50 mb-3">Portada del Devocional</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files[0]; if (!file) return; setSaving(true);
                  try { const { file_url } = await base44.integrations.Core.UploadFile({ file }); setFormData({...formData, image_url: file_url}); } catch(err) { console.error(err); toast.error("Error al subir la imagen."); }
                  setSaving(false);
                }} className="mx-auto block text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
                {formData.image_url && <img src={formData.image_url} alt="" className="mt-4 h-32 rounded-xl object-cover mx-auto shadow-lg" />}
                <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image_url: url})} contextHint="devotional cover, spiritual and warm" />
              </div>
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título *" className="w-full px-4 py-3.5 font-serif text-[18px] font-bold bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <input value={formData.subtitulo} onChange={e => setFormData({...formData, subtitulo: e.target.value})} placeholder="Subtítulo" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <div className="grid grid-cols-2 gap-4">
                <input value={formData.dia} onChange={e => setFormData({...formData, dia: e.target.value})} placeholder="Día (ej: Día 1)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                <input type="date" value={formData.fecha} onChange={e => setFormData({...formData, fecha: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              </div>
              <select value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold">
                {CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
              </select>
              <textarea value={formData.versiculo} onChange={e => setFormData({...formData, versiculo: e.target.value})} placeholder="Versículo Clave" rows={2} className="w-full px-4 py-3 font-serif italic text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white resize-none" />
              <div className="bg-white rounded-xl overflow-hidden text-black mb-4">
                <div className="bg-slate-100 px-4 py-2 font-sans text-[12px] font-bold text-slate-500 border-b">Reflexión *</div>
                <ReactQuill theme="snow" value={formData.reflexion} onChange={val => setFormData({...formData, reflexion: val})} modules={quillModules} className="h-[200px] border-none" />
              </div>
              <div className="bg-white rounded-xl overflow-hidden text-black mt-12">
                <div className="bg-slate-100 px-4 py-2 font-sans text-[12px] font-bold text-slate-500 border-b">Aplicación Práctica (Opcional)</div>
                <ReactQuill theme="snow" value={formData.aplicacion} onChange={val => setFormData({...formData, aplicacion: val})} modules={quillModules} className="h-[120px] border-none" />
              </div>
              <div className="pt-10 space-y-3">
                {formData.id && (
                  <button onClick={handleSave} disabled={saving || !formData.title || !formData.reflexion} className="w-full py-4 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2">
                    {saving ? "Guardando..." : <><Save size={16} /> Guardar Cambios</>}
                  </button>
                )}
                <button onClick={async () => {
                  if(!formData.title || !formData.reflexion) return;
                  setSaving(true);
                  try {
                    const { id, ...rest } = formData;
                    await base44.entities.Devocional.create(rest);
                    setShowForm(false);
                    setFormData({ id: undefined, title: "", subtitulo: "", dia: "", fecha: "", versiculo: "", reflexion: "", aplicacion: "", categoria: "General", published: true, image_url: "" });
                    loadData();
                    toast.success("Devocional creado.");
                  } catch(e) {
                    console.error(e);
                    toast.error("Error al crear el devocional. Intenta de nuevo.");
                  }
                  setSaving(false);
                }} disabled={saving || !formData.title || !formData.reflexion} className={`w-full py-4 rounded-full font-sans font-bold text-[14px] disabled:opacity-40 flex items-center justify-center gap-2 ${formData.id ? "bg-white/10 text-white border border-white/15 hover:bg-white/15" : "bg-ndfm-gold text-ndfm-dark shadow-gold hover:bg-ndfm-gold-light"}`}>
                  {saving ? "Creando..." : <><Plus size={16} /> Crear Nuevo Devocional</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-white/50 mb-6">{t('common.scanToShare')}</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <button onClick={() => setQrData(null)} className="w-full min-h-11 bg-ndfm-gold/10 text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">{t('common.close')}</button>
          </div>
        </div>
      )}

      {editingCatTile && (
        <CategoryTileEditor
          category={editingCatTile}
          currentData={{ image_url: catCustomImages[editingCatTile], label: editingCatTile }}
          onSave={async (cat, form) => {
            const newCustom = { ...catCustomImages, [cat]: form.image_url };
            setCatCustomImages(newCustom);
            const existing = await base44.entities.PageSetting.filter({ page_id: "devocional_cat_images" }, "-created_date", 1);
            const payload = { page_id: "devocional_cat_images", data: JSON.stringify(newCustom) };
            if (existing.length > 0) await base44.entities.PageSetting.update(existing[0].id, payload);
            else await base44.entities.PageSetting.create(payload);
          }}
          onClose={() => setEditingCatTile(null)}
        />
      )}

      <InsightTriggerButton contextType="devotional_reading" contextData={expandedId ? devocionales.find(d => d.id === expandedId)?.title : "browsing"} />
    </div>
  );
}