import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, X, Search, Upload, Edit2, FileText, Crown } from "lucide-react";
import AnimatedIcon from "../AnimatedIcon";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import Nav from "../Nav";
import Footer from "../Footer";
import BackButton from "../BackButton";
import AiImageGenerator from "../AiImageGenerator";
import MiniCalendarPicker from "../MiniCalendarPicker";
import AdminHeroEditor from "../admin/AdminHeroEditor";
import OrganizedSermonGrid from "../sermons/OrganizedSermonGrid";

export default function SinglePreacherPage({
  name,
  role,
  bio,
  profileImage,
  headerImage,
  speakerMatchNames,
  accentColor = "ndfm-gold",
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [sermons, setSermons] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [heroData, setHeroData] = useState(null);
  const [editingHero, setEditingHero] = useState(false);
  const pageId = `preacher-${name.replace(/\s+/g, '-').toLowerCase()}`;

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: pageId }).then(res => {
      if (res.length > 0) setHeroData(res[0]);
    }).catch(() => {});
  }, [pageId]);

  const heroImg = heroData?.image_url || headerImage;
  const heroTag = heroData?.tag || role;
  const heroTitle = heroData?.title || name;
  const heroSub = heroData?.subtitle || "Nación de Fe Michigan — UCDH Casa Apostólica de Avivamiento";

  const [formData, setFormData] = useState({
    title: "", speaker: name, series: "", date: "", duration: "",
    category: "General", thumbnail: "", video_url: "", audio_url: "",
    apple_podcast_url: "", spotify_url: "", pdf_url: "", featured: false,
  });

  const load = () => {
    base44.entities.Sermon.list("-created_date", 200).then(all => {
      setSermons(all.filter(s =>
        speakerMatchNames.some(n => s.speaker?.toLowerCase().includes(n.toLowerCase()))
      ));
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const q = search.toLowerCase();
  const filtered = sermons.filter(s =>
    !q || s.title?.toLowerCase().includes(q) || s.series?.toLowerCase().includes(q)
  );

  const handleSave = async () => {
    if (!formData.title) return;
    setSaving(true);
    await base44.entities.Sermon.create(formData);
    setShowForm(false);
    setFormData({ ...formData, title: "", series: "", date: "", duration: "", thumbnail: "", video_url: "", audio_url: "", apple_podcast_url: "", spotify_url: "", pdf_url: "" });
    load();
    setSaving(false);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImg} alt="" className="w-full h-full object-cover object-[center_15%] sm:object-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0806]/60 via-[#0A0806]/40 to-ndfm-dark" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0806]/70 to-transparent" />
        </div>

        {isAdmin && (
          <button onClick={() => setEditingHero(true)} className="absolute top-20 sm:top-24 right-4 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white font-sans text-[12px] font-bold flex items-center gap-2 transition-colors">
            <Edit2 size={14} /> Editar
          </button>
        )}

        <div className="relative z-10 pt-20 sm:pt-24 lg:pt-36 pb-12 sm:pb-14 lg:pb-20 px-4 sm:px-6 text-center flex flex-col justify-end" style={{ minHeight: '75dvh' }}>
          <div className="max-w-[800px] mx-auto hidden lg:block mb-6">
            <BackButton fallback="/predicadores" />
          </div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-black tracking-[4px] uppercase px-6 py-2 rounded-full mb-5 backdrop-blur">
              {heroTag}
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(30px,7vw,64px)", lineHeight: 1.05 }}>
              {heroTitle}
            </h1>
            <div className="w-16 h-1 bg-ndfm-gold mx-auto rounded-full mb-5" />
            <p className="font-serif text-white/55 text-[15px] md:text-[18px] leading-relaxed max-w-[600px] mx-auto">
              {heroSub}
            </p>
          </motion.div>
        </div>
      </section>

      {editingHero && (
        <AdminHeroEditor
          pageId={pageId}
          current={heroData}
          defaults={{ image_url: headerImage, tag: role, title: name, subtitle: "Nación de Fe Michigan — UCDH Casa Apostólica de Avivamiento" }}
          onSave={(updated) => { setHeroData(updated); setEditingHero(false); }}
          onClose={() => setEditingHero(false)}
        />
      )}

      {/* ═══ PROFILE CARD — full width, bigger ═══ */}
      <section className="py-16 px-4 md:px-6 bg-ndfm-deeper">
        <div className="max-w-[900px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="relative group"
          >
            <div className="absolute -inset-[2px] bg-gradient-to-br from-ndfm-gold/40 via-transparent to-ndfm-gold/20 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-sm" />
            <div className="relative bg-ndfm-surface border border-white/10 group-hover:border-ndfm-gold/40 rounded-[2rem] overflow-hidden transition-all duration-500 shadow-xl group-hover:shadow-[0_20px_60px_rgba(209,171,92,0.2)]">
              <div className="flex flex-col md:flex-row">
                {/* Image */}
                <div className="relative w-full md:w-[380px] h-[360px] sm:h-[420px] md:h-[480px] shrink-0 overflow-hidden">
                  <img src={profileImage} alt={name} className="w-full h-full object-cover object-[center_15%] group-hover:scale-[1.03] transition-transform duration-[1200ms]" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ndfm-surface/30 hidden md:block" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent md:hidden" />
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-ndfm-gold/60 to-transparent" />
                </div>
                {/* Content */}
                <div className="flex-1 p-7 md:p-10 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <AnimatedIcon icon={Crown} size={16} containerSize="w-9 h-9" gradient={accentColor === "ndfm-gold" ? "gold" : accentColor} animate={true} rounded="rounded-lg" />
                    <span className="font-sans text-[9px] font-black tracking-[3px] text-ndfm-gold uppercase bg-ndfm-gold/10 border border-ndfm-gold/20 px-4 py-1.5 rounded-full">
                      {role}
                    </span>
                  </div>
                  <h2 className="font-serif font-black text-white text-[26px] md:text-[32px] leading-tight mb-4 group-hover:text-ndfm-gold transition-colors duration-300">
                    {name}
                  </h2>
                  <p className={`font-sans text-white/55 text-[13px] md:text-[14px] leading-[1.9] ${!bioExpanded ? "line-clamp-4 md:line-clamp-none" : ""}`}>
                    {bio}
                  </p>
                  {bio?.length > 150 && (
                    <button onClick={() => setBioExpanded(!bioExpanded)} className="md:hidden font-sans text-ndfm-gold text-[12px] font-bold mt-2">
                      {bioExpanded ? "Ver menos" : "Leer más..."}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ SERMONS ═══ */}
      <section className="py-16 px-4 md:px-6">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-10">
            <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">MENSAJES & ENSEÑANZAS</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[36px] leading-tight mb-3">Sermones</h2>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto rounded-full" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 mb-8">
            <div className="relative flex-1 w-full">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar mensajes..." className="w-full pl-10 pr-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
            </div>
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all shrink-0">
                <Plus size={14} /> Añadir Mensaje
              </button>
            )}
          </div>

          <OrganizedSermonGrid
            sermons={filtered}
            isAdmin={isAdmin}
            onSermonUpdated={(updated) => setSermons(prev => prev.map(x => x.id === updated.id ? updated : x))}
            compact
          />
        </div>
      </section>

      {/* Admin form */}
      {showForm && (
        <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[560px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif font-bold text-white text-[18px]">Añadir Mensaje</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título *" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <input value={formData.series} onChange={e => setFormData({ ...formData, series: e.target.value })} placeholder="Serie" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <MiniCalendarPicker value={formData.date} onChange={d => setFormData({ ...formData, date: d })} label="Fecha" />
                <input value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} placeholder="Duración" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              </div>
              <input value={formData.video_url} onChange={e => setFormData({ ...formData, video_url: e.target.value })} placeholder="URL del Video (YouTube)" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <input value={formData.audio_url} onChange={e => setFormData({ ...formData, audio_url: e.target.value })} placeholder="URL del Audio (MP3)" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input value={formData.apple_podcast_url} onChange={e => setFormData({ ...formData, apple_podcast_url: e.target.value })} placeholder="Apple Podcasts" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
                <input value={formData.spotify_url} onChange={e => setFormData({ ...formData, spotify_url: e.target.value })} placeholder="Spotify" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              </div>
              <div className="space-y-2">
                <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5">
                  <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white/70">Subir Miniatura</span>
                  <input type="file" className="hidden" accept="image/*" onChange={async e => {
                    const file = e.target.files[0]; if (!file) return; setSaving(true);
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData(f => ({ ...f, thumbnail: file_url })); setSaving(false);
                  }} />
                </label>
                <AiImageGenerator onImageGenerated={url => setFormData(f => ({ ...f, thumbnail: url }))} contextHint="sermon thumbnail" />
              </div>
              <div>
                <label className="flex items-center justify-center gap-2 w-full bg-amber-500/10 border border-amber-500/20 rounded-xl py-3 cursor-pointer hover:bg-amber-500/15 transition-colors">
                  <FileText size={14} className="text-amber-400" /> <span className="font-sans text-[12px] font-bold text-amber-300">Subir PDF del Sermón</span>
                  <input type="file" className="hidden" accept=".pdf" onChange={async e => {
                    const file = e.target.files[0]; if (!file) return; setSaving(true);
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setFormData(f => ({ ...f, pdf_url: file_url })); setSaving(false);
                  }} />
                </label>
                {formData.pdf_url && <p className="font-sans text-[11px] text-amber-400 mt-1">✓ PDF cargado</p>}
              </div>
              {formData.thumbnail && <img src={formData.thumbnail} className="h-20 rounded-lg object-cover" />}
              <button onClick={handleSave} disabled={saving || !formData.title} className="w-full py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                {saving ? "Guardando..." : "Publicar Mensaje"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}