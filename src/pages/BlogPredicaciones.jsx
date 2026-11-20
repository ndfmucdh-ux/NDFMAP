import Nav from "../components/Nav";
import NativeSelect from "@/components/ui/NativeSelect";
import Footer from "../components/Footer";
import { useState, useEffect, useRef } from "react";
import enableAlerts from "@/lib/enableAlerts";
import { Play, Clock, Search, X, Plus, Trash2, QrCode, Edit, BellRing, Link as LinkIcon, Wand2, Headphones } from "lucide-react";
import SermonExpandableCard from "../components/sermons/SermonExpandableCard";
import MiniCalendarPicker from "../components/MiniCalendarPicker";
import SermonAiAssistant from "../components/sermon/SermonAiAssistant";
import AiImageGenerator from "../components/AiImageGenerator";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import ConnectHero from "@/components/conectar/ConnectHero";
import { calmHeroGhost } from "@/components/conectar/connectStyles";
import InsightContext from "../components/insights/InsightContext";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import ContentSkeletonGrid from "../components/shared/ContentSkeletonGrid";
import AwakenWatermark from '@/components/brand/AwakenWatermark';

const SERMON_FALLBACKS = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=700&q=80",
  "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
  "https://images.unsplash.com/photo-1560439514-4e9645039924?w=700&q=80",
  "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=700&q=80",
  "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=700&q=80",
];
const getSermonThumb = (s, i) => s.thumbnail || SERMON_FALLBACKS[i % SERMON_FALLBACKS.length];

export default function BlogPredicaciones() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const [sermons, setSermons] = useState([]);
  const [preachers, setPreachers] = useState([]);
  const [categories, setCategories] = useState(["Todos", "Identidad", "Reino", "Paternidad", "Comunidad"]);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState(() => new URLSearchParams(window.location.search).get('search') || '');
  const seriesFilter = useSearchParams()[0].get('serie') || '';
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", speaker: "", series: "", date: "", duration: "", category: "Identidad", thumbnail: "", video_url: "", audio_url: "", apple_podcast_url: "", spotify_url: "", featured: false });
  const [saving, setSaving] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [showAiAssistant, setShowAiAssistant] = useState(false);

  const loadData = async () => {
    try {
      const loadAllSermons = async () => {
        const all = [];
        for (let skip = 0; ; skip += 200) {
          const page = await base44.entities.Sermon.list("-created_date", 200, skip);
          all.push(...page);
          if (page.length < 200) return all;
        }
      };
      const [sermonsData, preachersData] = await Promise.all([
        loadAllSermons(),
        base44.entities.Predicador.list("-created_date", 100)
      ]);
      setSermons(sermonsData.filter(s => s.network !== 'fcd'));
      setPreachers(preachersData.filter(p => p.network !== 'fcd'));
      
      const dynamicCategories = new Set(["Todos", "Identidad", "Reino", "Paternidad", "Comunidad"]);
      sermonsData.forEach(s => {
        if (s.category) dynamicCategories.add(s.category);
      });
      setCategories(Array.from(dynamicCategories));

      const params = new URLSearchParams(window.location.search);
      const sermonId = params.get('sermon');
      if (sermonId) {
        const s = sermonsData.find(x => x.id === sermonId);
        if (s) navigate(`/sermon?id=${encodeURIComponent(s.id)}`, { replace: true });
      }
    } catch(e) {
      toast.error("No se pudieron cargar los mensajes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const handleSave = async () => {
    if(!formData.title || !formData.speaker) return;
    setSaving(true);
    try {
      if (formData.id) {
        await base44.entities.Sermon.update(formData.id, formData);
      } else {
        await base44.entities.Sermon.create(formData);
      }
      setShowForm(false);
      setFormData({ id: undefined, title: "", speaker: "", series: "", date: "", duration: "", category: "Identidad", thumbnail: "", video_url: "", audio_url: "", apple_podcast_url: "", spotify_url: "", featured: false });
      loadData();
      toast.success(formData.id ? "Mensaje actualizado." : "Mensaje publicado.");
    } catch(e) {
      toast.error("No se pudo guardar el mensaje.");
    }
    setSaving(false);
  };

  const handleEdit = (s) => {
    setFormData({
      id: s.id,
      title: s.title || "",
      speaker: s.speaker || "",
      series: s.series || "",
      date: s.date || "",
      duration: s.duration || "",
      category: s.category || "General",
      thumbnail: s.thumbnail || "",
      video_url: s.video_url || "",
      audio_url: s.audio_url || "",
      apple_podcast_url: s.apple_podcast_url || "",
      spotify_url: s.spotify_url || "",
      featured: s.featured || false
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este mensaje?")) return;
    try {
      await base44.entities.Sermon.delete(id);
      loadData();
      toast.success("Mensaje eliminado.");
    } catch (error) {
      toast.error("No se pudo eliminar el mensaje.");
    }
  };

  const featured = sermons.find(s => s.featured);
  const q = searchQuery.toLowerCase();
  const filtered = sermons
    .filter(s => !s.featured || !!q || !!seriesFilter || activeCategory !== 'Todos')
    .filter(s => !seriesFilter || s.series === seriesFilter)
    .filter(s => activeCategory === "Todos" || s.category === activeCategory)
    .filter(s => !q || s.title.toLowerCase().includes(q) || s.speaker.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q));

  return (
    <div className="sermon-surface bg-calm-bg text-calm-ink min-h-screen">
      <Nav />

      <ConnectHero mono pageId="blog-predicaciones" back="/home" backLabel="Inicio" tag="Mensajes"
        title="Blog de Mensajes" subtitle="Mensajes que edifican, transforman y revelan el corazón del Padre."
        image="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80">
              <button onClick={() => enableAlerts(user, 'mensajes')} className={calmHeroGhost}>
                <BellRing size={14} /> Notificarme
              </button>
              <button onClick={() => { navigate('/audio-sermones'); window.scrollTo(0,0); }} className={calmHeroGhost}>
                <Headphones size={14} /> Audio & Podcasts
              </button>
              {isAdmin && (
                <>
                  <button onClick={() => setShowAiAssistant(true)} className={calmHeroGhost}>
                    <Wand2 size={14} /> Asistente IA
                  </button>
                  <button onClick={() => setShowForm(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-calm-paper px-5 py-2.5 font-body text-sm font-semibold text-calm-ink hover:bg-calm-sand">
                    <Plus size={14} /> Añadir Mensaje
                  </button>
                </>
              )}
      </ConnectHero>

      <div className="px-6 lg:px-20 max-w-[1200px] mx-auto pt-8">
        <MinistryDailyQuest
          ministryId="predicaciones"
          questTitle="Mensaje del Día"
          questDescription="Escucha un mensaje y toma notas sobre lo que el Padre te habla"
          xpReward={25}
        />
      </div>

      {/* Featured */}
      {featured && !q && !seriesFilter && activeCategory === 'Todos' && (
        <section className="py-14 px-6 lg:px-20 bg-calm-sand">
          <div className="max-w-[1200px] mx-auto">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-calm-sage uppercase mb-6">MENSAJE DESTACADO</span>
            <div className="grid lg:grid-cols-2 gap-8 bg-calm-paper border border-calm-line rounded-3xl overflow-hidden relative">
              <AwakenWatermark />
              <div className="relative h-[280px] lg:h-auto overflow-hidden group">
                <img src={getSermonThumb(featured, 0)} alt={featured.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.4)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-calm-sage/90 flex items-center justify-center shadow-gold">
                    <Play size={24} className="text-calm-paper ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="p-8 flex flex-col justify-center">
                <span className="inline-block font-sans text-[9px] font-bold text-calm-sage bg-calm-sage/10 px-3 py-1 rounded-full mb-3">{featured.series}</span>
                <h3 className="font-serif font-bold text-calm-ink text-[26px] mb-2 leading-tight">{featured.title}</h3>
                <p className="font-sans font-bold text-calm-sage text-[13px] mb-1">{featured.speaker}</p>
                <div className="flex items-center gap-3 text-calm-muted font-sans text-[12px] mb-6">
                  <span>{featured.date}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Clock size={11} />{featured.duration}</span>
                </div>
                <div className="flex gap-3 mt-2">
                  <a href={featured.video_url || "https://www.youtube.com/@NaciondeFeMichigan"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-calm-sage text-calm-paper font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-calm-ink transition-all w-fit">
                    <Play size={14} /> Ver Mensaje
                  </a>
                  <button onClick={() => {
                    const url = `${window.location.origin}/blog-predicaciones?sermon=${featured.id}`;
                    setQrData({ url, title: featured.title });
                  }} className="inline-flex items-center justify-center w-12 h-12 bg-calm-sand/60 border border-calm-line text-calm-ink rounded-full hover:bg-calm-sage hover:text-calm-paper hover:border-calm-sage transition-all">
                    <QrCode size={18} />
                  </button>
                </div>
              </div>
              {isAdmin && (
                <div className="absolute top-4 right-4 flex gap-2">
                  <button onClick={() => handleEdit(featured)} className="bg-calm-paper text-calm-ink p-2 rounded-full hover:bg-calm-sand transition-colors">
                    <Edit size={14} />
                  </button>
                  <button onClick={() => handleDelete(featured.id)} className="bg-red-500/80 text-on-primary p-2 rounded-full hover:bg-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Search + Filter */}
      <div className="px-6 lg:px-20 py-6 bg-calm-bg border-b border-calm-line">
        <div className="max-w-[1200px] mx-auto space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por título, predicador o serie..."
              className="w-full pl-11 pr-10 py-3 font-serif text-[14px] text-calm-ink bg-calm-paper border border-calm-line rounded-xl focus:outline-none focus:border-calm-sage transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-calm-muted hover:text-calm-ink transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
          {/* Category filter */}
          <div className="calm-chip-strip">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-calm-sage text-calm-paper border-calm-sage" : "text-calm-muted border-calm-line hover:border-calm-sage"}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section ref={ref} className="py-14 px-6 lg:px-20 bg-calm-bg">
        <div className="max-w-[1200px] mx-auto">
          {searchQuery && (
            <p className="font-sans text-[13px] text-calm-muted mb-6">
              {filtered.length} resultado{filtered.length !== 1 ? "s" : ""} para "<span className="text-calm-sage">{searchQuery}</span>"
            </p>
          )}
          {loading ? <ContentSkeletonGrid count={6} /> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((s, i) => (
              <div key={s.id} className={`${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} transition-all duration-300`} style={{ transitionDelay: `${Math.min(i * 60, 600)}ms` }}>
                <SermonExpandableCard
                  s={s}
                  idx={i}
                  isAdmin={isAdmin}
                  onUpdated={(updated) => setSermons(prev => prev.map(x => x.id === updated.id ? updated : x))}
                />
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-16">
                <Search size={40} className="text-calm-muted mx-auto mb-4" />
                <p className="font-serif text-calm-muted text-[18px]">No se encontraron mensajes.</p>
                <button onClick={() => { setSearchQuery(""); setActiveCategory("Todos"); }} className="mt-3 font-sans text-[12px] text-calm-sage hover:underline">Limpiar búsqueda</button>
              </div>
            )}
          </div>}
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-6" onClick={() => setShowForm(false)}>
          <div className="bg-calm-paper border border-calm-line rounded-3xl p-8 max-w-[600px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-calm-ink text-[20px]">Añadir Mensaje</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-calm-sand text-calm-muted"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <p className="font-sans text-[11px] text-calm-muted mb-2 -mt-2">Puedes pegar enlaces de YouTube o Google Drive para videos.</p>
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título *" className="w-full px-4 py-3 font-serif text-[14px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
              
              {/* Predicador dropdown */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative w-full">
                  {preachers.length > 0 ? (
                    <NativeSelect value={formData.speaker} onChange={e => setFormData({...formData, speaker: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink appearance-none">
                      <option value="" className="bg-calm-bg text-calm-muted">Predicador *</option>
                      {preachers.map(p => <option key={p.id} value={p.name} className="bg-calm-bg">{p.name}</option>)}
                      <option value="__custom" className="bg-calm-bg">+ Escribir otro...</option>
                    </NativeSelect>
                  ) : (
                    <input value={formData.speaker} onChange={e => setFormData({...formData, speaker: e.target.value})} placeholder="Predicador *" className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
                  )}
                  {formData.speaker === "__custom" && (
                    <input autoFocus value="" onChange={e => setFormData({...formData, speaker: e.target.value})} placeholder="Nombre del predicador" className="w-full mt-2 px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
                  )}
                </div>
                <input value={formData.series} onChange={e => setFormData({...formData, series: e.target.value})} placeholder="Serie" className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
              </div>
              
              {/* Date with mini calendar + Duration */}
              <div className="grid grid-cols-2 gap-4">
                <MiniCalendarPicker value={formData.date} onChange={(d) => setFormData({...formData, date: d})} label="Fecha" />
                <input value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="Duración (ej: 52 min)" className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
              </div>
              
              {/* Category */}
              <div className="relative w-full">
                <input list="categories-list" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="Categoría (escribe o selecciona) *" className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
                <datalist id="categories-list">
                  {categories.filter(c => c !== "Todos").map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              
              {/* Video URL — YouTube or Google Drive */}
              <div className="space-y-2">
                <div className="relative w-full">
                  <input value={formData.video_url} onChange={e => setFormData({...formData, video_url: e.target.value})} placeholder="URL del Video (YouTube o Google Drive) *" className="w-full pl-4 pr-10 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
                  <LinkIcon size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-calm-sage/50" />
                </div>
                <p className="font-sans text-[10px] text-calm-muted pl-1">Soporta: youtube.com, youtu.be, drive.google.com/file/...</p>
              </div>
              
              {/* Audio & Podcast URLs */}
              <div className="space-y-3 pt-2">
                <p className="font-sans text-[11px] font-bold text-calm-muted uppercase tracking-wider flex items-center gap-2"><Headphones size={12}/> Audio & Podcasts</p>
                <input value={formData.audio_url} onChange={e => setFormData({...formData, audio_url: e.target.value})} placeholder="URL del Audio (MP3)" className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
                <div className="grid grid-cols-2 gap-3">
                  <input value={formData.apple_podcast_url} onChange={e => setFormData({...formData, apple_podcast_url: e.target.value})} placeholder="Apple Podcasts URL" className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
                  <input value={formData.spotify_url} onChange={e => setFormData({...formData, spotify_url: e.target.value})} placeholder="Spotify URL" className="w-full px-4 py-3 font-sans text-[13px] bg-calm-sand/60 border border-calm-line rounded-xl focus:border-calm-sage text-calm-ink" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="block font-sans text-[12px] text-calm-muted">Subir Miniatura (opcional)</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  setSaving(true);
                  try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({...formData, thumbnail: file_url});
                  } catch (err) {
                    alert("Error subiendo imagen");
                  }
                  setSaving(false);
                }} className="w-full text-[13px] text-calm-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-calm-sage/20 file:text-calm-sage hover:file:bg-calm-sage/30 cursor-pointer" />
              </div>
              {formData.thumbnail && <img src={formData.thumbnail} alt="Miniatura" className="h-20 rounded-lg object-cover" />}
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, thumbnail: url})} contextHint="sermon/preaching thumbnail image" />
              
              <label className="flex items-center gap-2 cursor-pointer mt-4 group">
                <div className={`w-5 h-5 rounded border ${formData.featured ? 'bg-calm-sage border-calm-sage' : 'border-calm-line group-hover:border-calm-sage'} flex items-center justify-center transition-colors`}>
                  {formData.featured && <svg className="w-3 h-3 text-calm-paper" viewBox="0 0 12 12" fill="none"><path d="M10 3L4.5 8.5L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
                <span className="font-sans text-[13px] text-calm-muted">Marcar como Destacado (solo puede haber uno)</span>
                <input type="checkbox" className="hidden" checked={formData.featured} onChange={e => setFormData({...formData, featured: e.target.checked})} />
              </label>

              <button onClick={handleSave} disabled={saving || !formData.title || !formData.speaker || !formData.video_url} className="w-full py-3 mt-4 rounded-full bg-calm-sage text-calm-paper font-sans font-bold text-[13px] shadow-gold hover:bg-calm-ink disabled:opacity-40">
                {saving ? "Guardando..." : formData.id ? "Guardar Cambios" : "Publicar Mensaje y Notificar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-black/70 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-calm-paper border border-calm-line rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-calm-ink text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-calm-muted mb-6">Escanea o comparte este código</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={() => { navigator.clipboard.writeText(qrData.url); toast.success("Enlace copiado"); }} className="w-full bg-calm-sage/10 text-calm-sage border border-calm-sage/30 hover:bg-calm-sage hover:text-calm-paper font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">
                Copiar Enlace
              </button>
              <button onClick={() => setQrData(null)} className="w-full text-calm-muted hover:text-calm-ink font-sans text-[12px] py-2 transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {showAiAssistant && <SermonAiAssistant onClose={() => setShowAiAssistant(false)} />}

      {<InsightContext contextType="sermon_browsing" contextData={activeCategory !== "Todos" ? activeCategory : ""} />}
      <Footer />
    </div>
  );
}