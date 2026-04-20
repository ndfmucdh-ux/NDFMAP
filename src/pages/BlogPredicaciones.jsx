import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { Play, Clock, Search, X, Plus, Trash2, QrCode, Edit, BellRing, Link as LinkIcon, Wand2, Headphones } from "lucide-react";
import SermonSummaryCard from "../components/sermon/SermonSummaryCard";
import PodcastLinks from "../components/sermon/PodcastLinks";
import MiniCalendarPicker from "../components/MiniCalendarPicker";
import SermonAiAssistant from "../components/sermon/SermonAiAssistant";
import SermonLiveReactions from "../components/sermon/SermonLiveReactions";
import AiImageGenerator from "../components/AiImageGenerator";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";
import EditableHeader from "../components/EditableHeader";
import InsightTriggerButton from "../components/insights/InsightTriggerButton";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const SERMON_FALLBACKS = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=700&q=80",
  "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
  "https://images.unsplash.com/photo-1560439514-4e9645039924?w=700&q=80",
  "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=700&q=80",
  "https://images.unsplash.com/photo-1447023029613-de35ab17c54e?w=700&q=80",
];
const getSermonThumb = (s, i) => s.thumbnail || SERMON_FALLBACKS[i % SERMON_FALLBACKS.length];

export default function BlogPredicaciones() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const [sermons, setSermons] = useState([]);
  const [preachers, setPreachers] = useState([]);
  const [categories, setCategories] = useState(["Todos", "Identidad", "Reino", "Paternidad", "Comunidad"]);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", speaker: "", series: "", date: "", duration: "", category: "Identidad", thumbnail: "", video_url: "", audio_url: "", apple_podcast_url: "", spotify_url: "", featured: false });
  const [saving, setSaving] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [showAiAssistant, setShowAiAssistant] = useState(false);

  const loadData = async () => {
    try {
      const [sermonsData, preachersData] = await Promise.all([
        base44.entities.Sermon.list("-created_date", 100),
        base44.entities.Predicador.list()
      ]);
      setSermons(sermonsData);
      setPreachers(preachersData);
      
      const dynamicCategories = new Set(["Todos", "Identidad", "Reino", "Paternidad", "Comunidad"]);
      sermonsData.forEach(s => {
        if (s.category) dynamicCategories.add(s.category);
      });
      setCategories(Array.from(dynamicCategories));

      const params = new URLSearchParams(window.location.search);
      const sermonId = params.get('sermon');
      if (sermonId) {
        const s = sermonsData.find(x => x.id === sermonId);
        if (s && s.video_url) window.location.href = s.video_url;
      }
    } catch(e) {}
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
    } catch(e) {}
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
    await base44.entities.Sermon.delete(id);
    loadData();
  };

  const featured = sermons.find(s => s.featured);
  const q = searchQuery.toLowerCase();
  const filtered = sermons
    .filter(s => !s.featured)
    .filter(s => activeCategory === "Todos" || s.category === activeCategory)
    .filter(s => !q || s.title.toLowerCase().includes(q) || s.speaker.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q));

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <section className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="blog-predicaciones"
          defaultTag="PREDICACIONES"
          defaultTitle="Blog de Mensajes"
          defaultSubtitle="Mensajes que edifican, transforman y revelan el corazón del Padre."
          defaultImage="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
        />
        <div className="relative z-10 max-w-[680px] mx-auto mt-6">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={() => {
                if (!user) { alert("Inicia sesión para recibir notificaciones."); return; }
                if ('Notification' in window) {
                  Notification.requestPermission().then(p => {
                    if (p === 'granted') { base44.auth.updateMe({ push_enabled: true }); alert("Notificaciones Push activadas para nuevos mensajes."); }
                  });
                }
              }} className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-sans font-bold text-[13px] px-6 py-2.5 rounded-full transition-all w-full sm:w-auto">
                <BellRing size={14} /> Notificarme
              </button>
              <button onClick={() => { navigate('/audio-sermones'); window.scrollTo(0,0); }} className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-sans font-bold text-[13px] px-6 py-2.5 rounded-full transition-all w-full sm:w-auto">
                <Headphones size={14} /> Audio & Podcasts
              </button>
              {isAdmin && (
                <>
                  <button onClick={() => setShowAiAssistant(true)} className="flex items-center justify-center gap-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-300 font-sans font-bold text-[13px] px-6 py-2.5 rounded-full transition-all w-full sm:w-auto">
                    <Wand2 size={14} /> Asistente IA
                  </button>
                  <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all w-full sm:w-auto">
                    <Plus size={14} /> Añadir Mensaje
                  </button>
                </>
              )}
            </div>
        </div>
      </section>

      <div className="px-6 lg:px-20 max-w-[1200px] mx-auto pt-8">
        <MinistryDailyQuest
          ministryId="predicaciones"
          questTitle="Mensaje del Día"
          questDescription="Escucha un mensaje y toma notas sobre lo que el Padre te habla"
          xpReward={25}
        />
      </div>

      {/* Featured */}
      {featured && !q && (
        <section className="py-14 px-6 lg:px-20 bg-ndfm-deeper">
          <div className="max-w-[1200px] mx-auto">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-6">MENSAJE DESTACADO</span>
            <div className="grid lg:grid-cols-2 gap-8 bg-ndfm-surface border border-[rgba(209,171,92,0.25)] rounded-3xl overflow-hidden relative">
              <div className="relative h-[280px] lg:h-auto overflow-hidden group">
                <img src={getSermonThumb(featured, 0)} alt={featured.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.4)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                    <Play size={24} className="text-ndfm-dark ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="p-8 flex flex-col justify-center">
                <span className="inline-block font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full mb-3">{featured.series}</span>
                <h3 className="font-serif font-bold text-white text-[26px] mb-2 leading-tight">{featured.title}</h3>
                <p className="font-sans font-bold text-ndfm-gold text-[13px] mb-1">{featured.speaker}</p>
                <div className="flex items-center gap-3 text-white/40 font-sans text-[12px] mb-6">
                  <span>{featured.date}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Clock size={11} />{featured.duration}</span>
                </div>
                <div className="flex gap-3 mt-2">
                  <a href={featured.video_url || "https://www.youtube.com/@naciondefe"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all w-fit">
                    <Play size={14} /> Ver Mensaje
                  </a>
                  <button onClick={() => {
                    const url = `${window.location.origin}/blog-predicaciones?sermon=${featured.id}`;
                    setQrData({ url, title: featured.title });
                  }} className="inline-flex items-center justify-center w-12 h-12 bg-white/5 border border-white/10 text-white rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:border-ndfm-gold transition-all">
                    <QrCode size={18} />
                  </button>
                </div>
              </div>
              {isAdmin && (
                <div className="absolute top-4 right-4 flex gap-2">
                  <button onClick={() => handleEdit(featured)} className="bg-white/80 text-ndfm-dark p-2 rounded-full hover:bg-white transition-colors">
                    <Edit size={14} />
                  </button>
                  <button onClick={() => handleDelete(featured.id)} className="bg-red-500/80 text-white p-2 rounded-full hover:bg-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Search + Filter */}
      <div className="px-6 lg:px-20 py-6 bg-ndfm-dark border-b border-white/5">
        <div className="max-w-[1200px] mx-auto space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por título, predicador o serie..."
              className="w-full pl-11 pr-10 py-3 font-serif text-[14px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
          {/* Category filter */}
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section ref={ref} className="py-14 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          {searchQuery && (
            <p className="font-sans text-[13px] text-white/40 mb-6">
              {filtered.length} resultado{filtered.length !== 1 ? "s" : ""} para "<span className="text-ndfm-gold">{searchQuery}</span>"
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((s, i) => (
              <div key={s.id} className={`space-y-3 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} transition-all duration-300`} style={{ transitionDelay: `${i * 60}ms` }}>
              <a href={s.video_url || "https://www.youtube.com/@naciondefe"} target="_blank" rel="noopener noreferrer" className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer block">
                {isAdmin && (
                  <div className="absolute top-2 right-2 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleEdit(s); }} className="bg-white/80 text-ndfm-dark p-2 rounded-full hover:bg-white transition-colors shadow">
                      <Edit size={12} />
                    </button>
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(s.id); }} className="bg-red-500/80 text-white p-2 rounded-full hover:bg-red-500 transition-colors shadow">
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
                <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const url = `${window.location.origin}/blog-predicaciones?sermon=${s.id}`;
                    setQrData({ url, title: s.title });
                  }} className="p-2 bg-black/50 hover:bg-ndfm-gold text-white hover:text-ndfm-dark rounded-full backdrop-blur-sm transition-colors">
                    <QrCode size={14} />
                  </button>
                </div>
                <div className="relative h-[180px] overflow-hidden">
                  <img src={getSermonThumb(s, i)} alt={s.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[rgba(15,13,11,0.45)]" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-12 h-12 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                      <Play size={18} className="text-ndfm-dark ml-0.5" />
                    </div>
                  </div>
                  {s.duration && (
                    <span className="absolute bottom-3 right-3 flex items-center gap-1 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full">
                      <Clock size={9} />{s.duration}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <span className="block font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{s.series}</span>
                  <h4 className="font-serif font-bold text-white text-[16px] mb-1 leading-tight">{s.title}</h4>
                  <p className="font-sans font-semibold text-ndfm-gold text-[12px] mb-1">{s.speaker}</p>
                  <p className="font-sans text-[11px] text-white/35 mb-2">{s.date}</p>
                  <PodcastLinks applePodcastUrl={s.apple_podcast_url} spotifyUrl={s.spotify_url} />
                </div>
              </a>
              <SermonSummaryCard sermon={s} isAdmin={isAdmin} onSummaryGenerated={(summary) => setSermons(prev => prev.map(x => x.id === s.id ? {...x, ai_summary: summary} : x))} />
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-16">
                <Search size={40} className="text-white/15 mx-auto mb-4" />
                <p className="font-serif text-white/35 text-[18px]">No se encontraron mensajes.</p>
                <button onClick={() => { setSearchQuery(""); setActiveCategory("Todos"); }} className="mt-3 font-sans text-[12px] text-ndfm-gold hover:underline">Limpiar búsqueda</button>
              </div>
            )}
          </div>
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[600px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Añadir Mensaje</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <p className="font-sans text-[11px] text-white/50 mb-2 -mt-2">Puedes pegar enlaces de YouTube o Google Drive para videos.</p>
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título *" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              
              {/* Predicador dropdown */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative w-full">
                  {preachers.length > 0 ? (
                    <select value={formData.speaker} onChange={e => setFormData({...formData, speaker: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white appearance-none">
                      <option value="" className="bg-ndfm-dark text-white/50">Predicador *</option>
                      {preachers.map(p => <option key={p.id} value={p.name} className="bg-ndfm-dark">{p.name}</option>)}
                      <option value="__custom" className="bg-ndfm-dark">+ Escribir otro...</option>
                    </select>
                  ) : (
                    <input value={formData.speaker} onChange={e => setFormData({...formData, speaker: e.target.value})} placeholder="Predicador *" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                  )}
                  {formData.speaker === "__custom" && (
                    <input autoFocus value="" onChange={e => setFormData({...formData, speaker: e.target.value})} placeholder="Nombre del predicador" className="w-full mt-2 px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                  )}
                </div>
                <input value={formData.series} onChange={e => setFormData({...formData, series: e.target.value})} placeholder="Serie" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              </div>
              
              {/* Date with mini calendar + Duration */}
              <div className="grid grid-cols-2 gap-4">
                <MiniCalendarPicker value={formData.date} onChange={(d) => setFormData({...formData, date: d})} label="Fecha" />
                <input value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="Duración (ej: 52 min)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              </div>
              
              {/* Category */}
              <div className="relative w-full">
                <input list="categories-list" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="Categoría (escribe o selecciona) *" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                <datalist id="categories-list">
                  {categories.filter(c => c !== "Todos").map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              
              {/* Video URL — YouTube or Google Drive */}
              <div className="space-y-2">
                <div className="relative w-full">
                  <input value={formData.video_url} onChange={e => setFormData({...formData, video_url: e.target.value})} placeholder="URL del Video (YouTube o Google Drive) *" className="w-full pl-4 pr-10 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                  <LinkIcon size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-ndfm-gold/50" />
                </div>
                <p className="font-sans text-[10px] text-white/30 pl-1">Soporta: youtube.com, youtu.be, drive.google.com/file/...</p>
              </div>
              
              {/* Audio & Podcast URLs */}
              <div className="space-y-3 pt-2">
                <p className="font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-2"><Headphones size={12}/> Audio & Podcasts</p>
                <input value={formData.audio_url} onChange={e => setFormData({...formData, audio_url: e.target.value})} placeholder="URL del Audio (MP3)" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                <div className="grid grid-cols-2 gap-3">
                  <input value={formData.apple_podcast_url} onChange={e => setFormData({...formData, apple_podcast_url: e.target.value})} placeholder="Apple Podcasts URL" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                  <input value={formData.spotify_url} onChange={e => setFormData({...formData, spotify_url: e.target.value})} placeholder="Spotify URL" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="block font-sans text-[12px] text-white/50">Subir Miniatura (opcional)</label>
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
                }} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
              </div>
              {formData.thumbnail && <img src={formData.thumbnail} alt="Miniatura" className="h-20 rounded-lg object-cover" />}
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, thumbnail: url})} contextHint="sermon/preaching thumbnail image" />
              
              <label className="flex items-center gap-2 cursor-pointer mt-4 group">
                <div className={`w-5 h-5 rounded border ${formData.featured ? 'bg-ndfm-gold border-ndfm-gold' : 'border-white/30 group-hover:border-ndfm-gold'} flex items-center justify-center transition-colors`}>
                  {formData.featured && <svg className="w-3 h-3 text-ndfm-dark" viewBox="0 0 12 12" fill="none"><path d="M10 3L4.5 8.5L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
                <span className="font-sans text-[13px] text-white/70">Marcar como Destacado (solo puede haber uno)</span>
                <input type="checkbox" className="hidden" checked={formData.featured} onChange={e => setFormData({...formData, featured: e.target.checked})} />
              </label>

              <button onClick={handleSave} disabled={saving || !formData.title || !formData.speaker || !formData.video_url} className="w-full py-3 mt-4 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
                {saving ? "Guardando..." : formData.id ? "Guardar Cambios" : "Publicar Mensaje y Notificar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-white/50 mb-6">Escanea o comparte este código</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={() => { navigator.clipboard.writeText(qrData.url); alert("Enlace copiado al portapapeles"); }} className="w-full bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">
                Copiar Enlace
              </button>
              <button onClick={() => setQrData(null)} className="w-full text-white/40 hover:text-white font-sans text-[12px] py-2 transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Sermon Live Reactions */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40">
        <SermonLiveReactions />
      </div>

      {showAiAssistant && <SermonAiAssistant onClose={() => setShowAiAssistant(false)} />}

      <InsightTriggerButton contextType="sermon_browsing" contextData={activeCategory !== "Todos" ? activeCategory : ""} />
      <Footer />
    </div>
  );
}