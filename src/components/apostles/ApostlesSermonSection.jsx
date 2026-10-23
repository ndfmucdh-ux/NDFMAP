import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Plus, X, Search, Upload, FileText } from "lucide-react";
import AiImageGenerator from "../AiImageGenerator";
import MiniCalendarPicker from "../MiniCalendarPicker";
import OrganizedSermonGrid from "../sermons/OrganizedSermonGrid";

export default function ApostlesSermonSection() {
  const { user } = useAuth();
  const isAdmin = ["admin", "super_admin", "master_admin"].includes(user?.role);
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

  const load = async () => {
    let all = [];
    let batch = await base44.entities.Sermon.list("-created_date", 500);
    all = batch;
    if (batch.length === 500) {
      const batch2 = await base44.entities.Sermon.list("created_date", 500);
      const ids = new Set(all.map(s => s.id));
      batch2.forEach(s => { if (!ids.has(s.id)) all.push(s); });
    }
    setSermons(all.filter(s =>
      FOUNDERS.some(f => s.speaker?.toLowerCase().includes(f.toLowerCase()))
    ));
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

        {/* Organized Sermon Grid */}
        <OrganizedSermonGrid
          sermons={filtered}
          isAdmin={isAdmin}
          onSermonUpdated={(updated) => setSermons(prev => prev.map(x => x.id === updated.id ? updated : x))}
        />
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
              <NativeSelect value={formData.speaker} onChange={e => setFormData({ ...formData, speaker: e.target.value })} className="w-full px-4 py-3 font-sans text-[13px] bg-ndfm-surface border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none">
                <option value="">Predicador *</option>
                <option value="Ap. Rafael Mojica">Ap. Rafael Mojica</option>
                <option value="Ap. Claribel Mojica">Ap. Claribel Mojica</option>
              </NativeSelect>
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