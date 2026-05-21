import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play, Plus, X, Trash2, Heart, MessageCircle, Send, CheckCircle, Video, Image as ImageIcon } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function TestimoniosMultimedia() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [videos, setVideos] = useState([]);
  const [comments, setComments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Forms and Modals
  const [formData, setFormData] = useState({ title: "", persona: "", duracion: "", video_url: "", thumbnail: "", category: "General" });
  const [saving, setSaving] = useState(false);
  
  const [activeMedia, setActiveMedia] = useState(null); // the one currently viewing
  const [commentText, setCommentText] = useState("");
  const [commenting, setCommenting] = useState(false);

  const loadData = async () => {
    try {
      const [vData, cData] = await Promise.all([
        base44.entities.TestimonioVideo.list("-created_date", 100),
        base44.entities.TestimonioComentario.list("-created_date", 500)
      ]);
      setVideos(vData);
      setComments(cData);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if(!formData.title || !formData.video_url) return;
    setSaving(true);
    try {
      await base44.entities.TestimonioVideo.create({
        ...formData,
        persona: formData.persona || user?.full_name || "Anónimo",
        aprobado: isAdmin // admins approve auto
      });
      setShowForm(false);
      setFormData({ title: "", persona: "", duracion: "", video_url: "", thumbnail: "", category: "General" });
      loadData();
      if(!isAdmin) toast.success("Tu testimonio fue enviado y será publicado tras la revisión del equipo pastoral.");
    } catch(e) { toast.error("Error guardando testimonio"); }
    setSaving(false);
  };

  const handleApprove = async (id) => {
    await base44.entities.TestimonioVideo.update(id, { aprobado: true });
    loadData();
  };

  const handleDelete = async (id) => {
    if(!confirm("¿Eliminar este testimonio?")) return;
    await base44.entities.TestimonioVideo.delete(id);
    loadData();
  };

  const handleLike = async (video) => {
    if(!user) { toast.error("Debes iniciar sesión para dar me gusta."); return; }
    await base44.entities.TestimonioVideo.update(video.id, { likes: (video.likes || 0) + 1 });
    loadData();
  };

  const handleComment = async () => {
    if(!commentText.trim() || !user || !activeMedia) return;
    setCommenting(true);
    try {
      await base44.entities.TestimonioComentario.create({
        testimonio_id: activeMedia.id,
        user_name: user.full_name || user.profile_name || "Usuario",
        user_email: user.email,
        text: commentText,
        date: new Date().toISOString()
      });
      setCommentText("");
      loadData();
    } catch(e) { toast.error("Error al comentar."); }
    setCommenting(false);
  };

  const visibleVideos = videos.filter(v => v.aprobado || isAdmin);

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center shrink-0">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">COMUNIDAD</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Testimonios Multimedia</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Historias de impacto, milagros y transformación. Sube tu historia en video, imagen o audio.</p>
            
            <button onClick={() => {
              if(!user) { toast.error("Inicia sesión para compartir tu testimonio."); return; }
              setShowForm(true);
            }} className="mt-8 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light mx-auto transition-all">
              <Video size={16} /> Compartir Mi Testimonio
            </button>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1200px] mx-auto px-6 lg:px-20 pt-8">
        <MinistryDailyQuest
          ministryId="testimonios-multi"
          questTitle="Inspírate Hoy"
          questDescription="Ve un testimonio multimedia y deja un comentario de ánimo"
          xpReward={20}
        />
      </div>
      <div className="flex-1 w-full max-w-[1200px] mx-auto px-6 lg:px-20 py-16">
        {loading ? (
          <div className="flex justify-center p-10"><div className="w-8 h-8 border-4 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>
        ) : visibleVideos.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-3xl">
            <Video size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/50 text-[18px]">Aún no hay testimonios multimedia publicados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleVideos.map(v => (
              <div key={v.id} className={`relative bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden flex flex-col group transition-all duration-300 ${!v.aprobado ? 'opacity-70 border-red-500/30' : 'hover:border-[rgba(209,171,92,0.45)]'}`}>
                
                {/* Admin Controls */}
                {isAdmin && (
                  <div className="absolute top-2 left-2 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!v.aprobado && <button onClick={() => handleApprove(v.id)} className="p-2 bg-green-500/90 text-white rounded-full hover:bg-green-500"><CheckCircle size={12} /></button>}
                    <button onClick={() => handleDelete(v.id)} className="p-2 bg-red-500/90 text-white rounded-full hover:bg-red-500"><Trash2 size={12} /></button>
                  </div>
                )}

                <div className="relative h-[200px] w-full bg-black cursor-pointer" onClick={() => setActiveMedia(v)}>
                  <img src={v.thumbnail || "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80"} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-60" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold group-hover:scale-110 transition-transform">
                      <Play size={20} className="text-ndfm-dark ml-1" />
                    </div>
                  </div>
                  {!v.aprobado && <div className="absolute top-3 right-3 bg-red-500 text-white font-sans font-bold text-[9px] px-2 py-1 rounded uppercase">Pendiente</div>}
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <span className="font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">{v.category}</span>
                  <h4 className="font-serif font-bold text-white text-[16px] mb-1 line-clamp-2">{v.title}</h4>
                  <p className="font-sans text-[11px] text-white/50 mb-4">{v.persona}</p>
                  
                  <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
                    <button onClick={() => handleLike(v)} className="flex items-center gap-1.5 font-sans text-[12px] font-semibold text-white/60 hover:text-red-400 transition-colors">
                      <Heart size={14} className={v.likes > 0 ? "fill-red-400 text-red-400" : ""} /> {v.likes || 0}
                    </button>
                    <button onClick={() => setActiveMedia(v)} className="flex items-center gap-1.5 font-sans text-[12px] font-semibold text-white/60 hover:text-ndfm-gold transition-colors">
                      <MessageCircle size={14} /> {comments.filter(c => c.testimonio_id === v.id).length}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-6 md:p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[22px]">Compartir Testimonio</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Da un título a tu testimonio *" className="w-full px-4 py-3 font-serif text-[15px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              {!user && <input value={formData.persona} onChange={e => setFormData({...formData, persona: e.target.value})} placeholder="Tu Nombre *" className="w-full px-4 py-3 font-serif text-[14px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />}
              
              <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                 <p className="font-sans text-[12px] text-white/50 mb-2">Enlace de tu video (YouTube, Vimeo, Google Drive)</p>
                 <div className="flex gap-2">
                    <Video size={18} className="text-white/40 shrink-0 mt-2" />
                    <input value={formData.video_url} onChange={e => setFormData({...formData, video_url: e.target.value})} placeholder="https://..." className="w-full bg-transparent border-b border-white/20 pb-2 font-sans text-[13px] text-white focus:outline-none focus:border-ndfm-gold" />
                 </div>
              </div>

              <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                 <p className="font-sans text-[12px] text-white/50 mb-2">Sube una imagen de portada (Opcional)</p>
                 <input type="file" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    setSaving(true);
                    try {
                      const { file_url } = await base44.integrations.Core.UploadFile({ file });
                      setFormData({...formData, thumbnail: file_url});
                    } catch (err) { toast.error("Error subiendo foto"); }
                    setSaving(false);
                 }} className="w-full text-[12px] text-white/70 file:mr-3 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
              </div>

              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, thumbnail: url})} contextHint="testimony video thumbnail" />

              <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold text-white">
                <option value="General">General</option>
                <option value="Sanidad">Sanidad</option>
                <option value="Provisión">Provisión Financiera</option>
                <option value="Restauración">Restauración Familiar</option>
                <option value="Salvación">Salvación</option>
              </select>

              <button onClick={handleSave} disabled={saving || !formData.title || !formData.video_url} className="w-full py-3.5 mt-2 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
                {saving ? "Enviando..." : "Enviar Testimonio"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Media Viewer Modal */}
      {activeMedia && (
        <div className="fixed inset-0 z-[200] bg-black flex flex-col md:flex-row overflow-hidden" onClick={() => setActiveMedia(null)}>
          <button className="absolute top-4 left-4 z-10 p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors md:hidden"><X size={20} /></button>
          
          {/* Left: Player */}
          <div className="flex-1 flex items-center justify-center relative bg-black" onClick={e => e.stopPropagation()}>
            <a href={activeMedia.video_url} target="_blank" rel="noopener noreferrer" className="relative group block w-full h-full flex flex-col items-center justify-center p-4">
              {activeMedia.thumbnail ? (
                <img src={activeMedia.thumbnail} alt="" className="max-h-full max-w-full object-contain opacity-50" />
              ) : (
                <Video size={80} className="text-white/20" />
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                   <div className="w-20 h-20 rounded-full bg-ndfm-gold shadow-gold flex items-center justify-center group-hover:scale-110 transition-transform">
                     <Play size={32} className="text-ndfm-dark ml-2" />
                   </div>
                   <p className="font-sans font-bold text-[14px] text-white bg-black/60 px-4 py-2 rounded-full backdrop-blur">Ver Video en Enlace Externo</p>
                </div>
              </div>
            </a>
          </div>

          {/* Right: Info & Comments */}
          <div className="w-full md:w-[400px] lg:w-[450px] bg-ndfm-surface flex flex-col h-[60vh] md:h-full border-l border-white/10" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-white/5 flex items-start justify-between shrink-0">
              <div>
                <h2 className="font-serif font-bold text-white text-[20px] mb-1">{activeMedia.title}</h2>
                <p className="font-sans text-[13px] text-ndfm-gold">{activeMedia.persona}</p>
              </div>
              <button onClick={() => setActiveMedia(null)} className="hidden md:block p-2 text-white/40 hover:text-white"><X size={20} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
               {comments.filter(c => c.testimonio_id === activeMedia.id).length === 0 ? (
                 <p className="text-white/40 text-[13px] font-sans text-center mt-10">Aún no hay comentarios. Sé el primero.</p>
               ) : comments.filter(c => c.testimonio_id === activeMedia.id).map(c => (
                 <div key={c.id} className="flex gap-3">
                   <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex items-center justify-center shrink-0 font-sans font-bold text-[12px] text-ndfm-gold uppercase">
                     {c.user_name.charAt(0)}
                   </div>
                   <div>
                     <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none p-3 px-4">
                       <p className="font-sans font-bold text-[12px] text-white/80 mb-1">{c.user_name}</p>
                       <p className="font-sans text-[13px] text-white/90 leading-relaxed">{c.text}</p>
                     </div>
                   </div>
                 </div>
               ))}
            </div>

            <div className="p-5 border-t border-white/5 bg-ndfm-deeper shrink-0">
               {user ? (
                 <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full p-1 pl-4 focus-within:border-ndfm-gold transition-colors">
                   <input value={commentText} onChange={e => setCommentText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleComment()} placeholder="Escribe un comentario..." className="flex-1 bg-transparent text-[13px] font-sans text-white focus:outline-none placeholder:text-white/30" />
                   <button onClick={handleComment} disabled={commenting || !commentText.trim()} className="w-10 h-10 rounded-full bg-ndfm-gold flex items-center justify-center text-ndfm-dark hover:bg-ndfm-gold-light disabled:opacity-50 shrink-0">
                     <Send size={14} className="ml-0.5" />
                   </button>
                 </div>
               ) : (
                 <p className="font-sans text-[12px] text-center text-white/40">Inicia sesión para comentar y participar.</p>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}