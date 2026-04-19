import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Play, Clock, Plus, X, Search, Wand2, Loader2, Upload, Headphones, FileText } from "lucide-react";
import SermonPdfSummaryCard from "../sermon/SermonPdfSummaryCard";
import PodcastLinks from "../sermon/PodcastLinks";
import AiImageGenerator from "../AiImageGenerator";
import MiniCalendarPicker from "../MiniCalendarPicker";
import ContentActionBar from "../shared/ContentActionBar";

export default function ApostlesSermonSection() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [sermons, setSermons] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "", speaker: "", series: "", date: "", duration: "",
    category: "Paternidad", thumbnail: "", video_url: "", audio_url: "",
    apple_podcast_url: "", spotify_url: "", pdf_url: "", featured: false
  });

  const FOUNDERS = ["Rafael Mojica", "Claribel Mojica"];

  const load = () => {
    base44.entities.Sermon.list("-created_date", 200).then(all => {
      setSermons(all.filter(s =>
        FOUNDERS.some(f => s.speaker?.toLowerCase().includes(f.toLowerCase()))
      ));
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const q = search.toLowerCase();
  const filtered = sermons.filter(s =>
    !q || s.title?.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q)
  );

  const handleSave = async () => {
    if (!formData.title || !formData.speaker) return;
    setSaving(true);
    await base44.entities.Sermon.create(formData);
    setShowForm(false);
    setFormData({ title: "", speaker: "", series: "", date: "", duration: "", category: "Paternidad", thumbnail: "", video_url: "", audio_url: "", apple_podcast_url: "", spotify_url: "", pdf_url: "", featured: false });
    load();
    setSaving(false);
  };

  return (
    <section className="py-16 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        {/* Section header */}
        <div className="text-center mb-10">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">MENSAJES & ENSEÑANZAS</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[36px] leading-tight mb-3">Sermones de los Apóstoles</h2>
          <div className="w-12 h-1 bg-ndfm-gold mx-auto rounded-full mb-4" />
          <p className="font-serif text-white/50 text-[15px] max-w-[600px] mx-auto">
            Mensajes que transforman, enseñanzas que establecen el diseño del Padre.
          </p>
        </div>

        {/* Search + Admin button */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-8">
          <div className="relative flex-1 w-full">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar mensajes..."
              className="w-full pl-10 pr-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none"
            />
          </div>
          {isAdmin && (
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all shrink-0">
              <Plus size={14} /> Añadir Mensaje
            </button>
          )}
        </div>

        {/* Sermons grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Headphones size={40} className="text-white/10 mx-auto mb-4" />
            <p className="font-serif text-white/30 text-[16px]">
              {search ? "Sin resultados." : "Aún no hay mensajes publicados de los Apóstoles."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(s => (
              <div key={s.id} className="space-y-3">
                <a href={s.video_url || "#"} target="_blank" rel="noopener noreferrer"
                  className="block bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden group hover:border-ndfm-gold/40 hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300">
                  <div className="relative h-[180px] overflow-hidden">
                    <img src={s.thumbnail || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                        <Play size={18} className="text-ndfm-dark ml-0.5" />
                      </div>
                    </div>
                    {s.duration && (
                      <span className="absolute bottom-2 right-2 bg-black/70 text-white/70 font-sans text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Clock size={8} />{s.duration}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <span className="block font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{s.series || s.category}</span>
                    <h4 className="font-serif font-bold text-white text-[15px] leading-tight mb-1">{s.title}</h4>
                    <p className="font-sans text-ndfm-gold text-[11px] font-semibold mb-1">{s.speaker}</p>
                    <p className="font-sans text-white/30 text-[10px]">{s.date}</p>
                    <PodcastLinks applePodcastUrl={s.apple_podcast_url} spotifyUrl={s.spotify_url} className="mt-2" />
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <ContentActionBar
                        title={s.title}
                        shareUrl={`${window.location.origin}/blog-predicaciones?id=${s.id}`}
                        textContent={`${s.title} — ${s.speaker}`}
                        pdfUrl={s.pdf_url}
                        emailSubject={`NDFM Sermón — ${s.title}`}
                        compact
                      />
                    </div>
                  </div>
                </a>
                <SermonPdfSummaryCard
                  sermon={s}
                  isAdmin={isAdmin}
                  onUpdated={(updated) => setSermons(prev => prev.map(x => x.id === s.id ? updated : x))}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin form modal */}
      {showForm && (
        <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[560px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif font-bold text-white text-[18px]">Añadir Mensaje</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título *" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <select value={formData.speaker} onChange={e => setFormData({ ...formData, speaker: e.target.value })} className="w-full px-4 py-3 font-sans text-[13px] bg-ndfm-surface border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none">
                <option value="">Predicador *</option>
                <option value="Ap. Rafael Mojica">Ap. Rafael Mojica</option>
                <option value="Ap. Claribel Mojica">Ap. Claribel Mojica</option>
              </select>
              <input value={formData.series} onChange={e => setFormData({ ...formData, series: e.target.value })} placeholder="Serie" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <MiniCalendarPicker value={formData.date} onChange={d => setFormData({ ...formData, date: d })} label="Fecha" />
                <input value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} placeholder="Duración" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              </div>
              <input value={formData.video_url} onChange={e => setFormData({ ...formData, video_url: e.target.value })} placeholder="URL del Video (YouTube)" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <input value={formData.audio_url} onChange={e => setFormData({ ...formData, audio_url: e.target.value })} placeholder="URL del Audio (MP3)" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input value={formData.apple_podcast_url} onChange={e => setFormData({ ...formData, apple_podcast_url: e.target.value })} placeholder="Apple Podcasts URL" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
                <input value={formData.spotify_url} onChange={e => setFormData({ ...formData, spotify_url: e.target.value })} placeholder="Spotify URL" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              </div>
              <div className="space-y-2">
                <label className="block font-sans text-[11px] text-white/50">Miniatura</label>
                <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5">
                  <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white/70">Subir Imagen</span>
                  <input type="file" className="hidden" accept="image/*" onChange={async e => {
                    const file = e.target.files[0]; if (!file) return;
                    setSaving(true);
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({ ...formData, thumbnail: file_url });
                    setSaving(false);
                  }} />
                </label>
                <AiImageGenerator onImageGenerated={url => setFormData({ ...formData, thumbnail: url })} contextHint="sermon thumbnail for apostolic church" />
              </div>
              {formData.thumbnail && <img src={formData.thumbnail} className="h-20 rounded-lg object-cover" />}
              <div>
                <label className="flex items-center justify-center gap-2 w-full bg-amber-500/10 border border-amber-500/20 rounded-xl py-3 cursor-pointer hover:bg-amber-500/15 transition-colors">
                  <FileText size={14} className="text-amber-400" /> <span className="font-sans text-[12px] font-bold text-amber-300">Subir PDF del Sermón</span>
                  <input type="file" className="hidden" accept=".pdf" onChange={async e => {
                    const file = e.target.files[0]; if (!file) return;
                    setSaving(true);
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData({ ...formData, pdf_url: file_url });
                    setSaving(false);
                  }} />
                </label>
                {formData.pdf_url && <p className="font-sans text-[11px] text-amber-400 mt-1">✓ PDF cargado</p>}
              </div>
              <button onClick={handleSave} disabled={saving || !formData.title || !formData.speaker} className="w-full py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                {saving ? "Guardando..." : "Publicar Mensaje"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}