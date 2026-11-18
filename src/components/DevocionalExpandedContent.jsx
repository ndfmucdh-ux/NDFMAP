import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { BookOpen, Bookmark, QrCode, Share, CheckCircle, MessageSquare, Heart, Send, User, FileDown } from "lucide-react";
import DevocionalPrivateNotes from "./DevocionalPrivateNotes";
import NaturalVoicePlayer from "./NaturalVoicePlayer";
import { toast } from "sonner";
import useOptimisticRecords from '@/hooks/useOptimisticRecords';

/* 
  Devotional content is stored as HTML (from ReactQuill). 
  We apply the same visual styling as ClaseCard via CSS classes.
*/

export default function DevocionalExpandedContent({ d, setQrData }) {
  const { user } = useAuth();
  const [favoritos, setFavoritos] = useState([]);
  const { records: comentarios, setRecords: setComentarios, createRecord: createComment, updateRecord: updateComment, isPending: sendingComment } = useOptimisticRecords('DevocionalComentario');
  const [newComment, setNewComment] = useState("");
  const [completed, setCompleted] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (user) {
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }, "-created_date", 1000).then(setFavoritos).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    base44.entities.DevocionalComentario.filter({ devocional_id: d.id }, "-date", 100).then(setComentarios).catch(() => {});
    return () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
  }, [d.id]);

  const handleToggleFavorito = async () => {
    if (!user) return;
    const existing = favoritos.find(f => f.devocional_id === d.id);
    if (existing) {
      await base44.entities.DevocionalFavorito.delete(existing.id);
      setFavoritos(favoritos.filter(f => f.id !== existing.id));
    } else {
      const fav = await base44.entities.DevocionalFavorito.create({ user_email: user.email, devocional_id: d.id, devocional_title: d.title });
      setFavoritos([...favoritos, fav]);
    }
  };

  const handlePostComment = async () => {
    if (!user || !newComment.trim() || sendingComment) return;
    const draft = newComment;
    setNewComment('');
    const saved = await createComment({
      devocional_id: d.id, user_email: user.email, user_name: user.profile_name || user.full_name || 'Usuario',
      user_avatar: user.avatar_url || '', text: draft, date: new Date().toISOString(), likes: 0, liked_by: []
    });
    if (!saved) setNewComment(current => current || draft);
  };

  const handleLikeComment = async (com) => {
    if (!user || com._optimistic) return;
    const liked = com.liked_by?.includes(user.email);
    await updateComment(com.id, {
      likes: Math.max(0, (com.likes || 0) + (liked ? -1 : 1)),
      liked_by: liked ? com.liked_by.filter(e => e !== user.email) : [...(com.liked_by || []), user.email]
    });
  };

  const isFav = favoritos.find(f => f.devocional_id === d.id);

  return (
    <div className="px-6 md:px-10 py-8 md:py-10">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <NaturalVoicePlayer
          title={d.title}
          htmlContent={d.reflexion}
          label="Escuchar Devocional"
        />
        <div className="flex items-center gap-2">
          <button onClick={handleToggleFavorito} className={`p-2 rounded-full transition-colors ${isFav ? 'bg-calm-sage text-calm-paper' : 'bg-calm-sand/60 text-calm-muted hover:text-calm-sage border border-calm-line'}`}>
            <Bookmark size={16} className={isFav ? 'fill-white' : ''} />
          </button>
          <button onClick={() => setQrData({ url: `${window.location.origin}/devocionales?id=${d.id}`, title: d.title })} className="p-2 bg-calm-sand/60 text-calm-muted hover:text-calm-sage border border-calm-line rounded-full transition-colors">
            <QrCode size={16} />
          </button>
          <button onClick={() => {
            if (navigator.share) navigator.share({ title: d.title, url: `${window.location.origin}/devocionales?id=${d.id}` }).catch(() => {});
            else { navigator.clipboard.writeText(`${window.location.origin}/devocionales?id=${d.id}`); toast.success("Enlace copiado"); }
          }} className="p-2 bg-calm-sand/60 text-calm-muted hover:text-calm-sage border border-calm-line rounded-full transition-colors">
            <Share size={16} />
          </button>
        </div>
      </div>

      {/* Subtitulo */}
      {d.subtitulo && (
        <p className="font-serif italic text-calm-muted text-[16px] mb-8">{d.subtitulo}</p>
      )}

      {/* Versículo — styled like ClaseCard blockquote */}
      {d.versiculo && (
        <div className="bg-calm-sage/10 border-l-4 border-calm-sage rounded-r-2xl p-6 mb-8">
          <p className="font-sans font-bold text-[11px] text-calm-sage uppercase tracking-widest mb-2">📖 Versículo Clave</p>
          <p className="font-serif text-calm-ink text-[15px] md:text-[16px] leading-[1.9]">{d.versiculo}</p>
        </div>
      )}

      {/* Reflexion — HTML content styled to match ClaseCard Markdown look */}
      <div
        className="devocional-clase-content"
        dangerouslySetInnerHTML={{ __html: d.reflexion }}
      />

      {/* Aplicacion */}
      {d.aplicacion && (
        <div className="mt-10 bg-calm-sage/5 rounded-2xl p-8 border border-calm-line">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-calm-sage/20 flex items-center justify-center">
              <BookOpen size={16} className="text-calm-sage" />
            </div>
            <h3 className="font-serif font-bold text-[20px] text-calm-sage">Aplicación Práctica</h3>
          </div>
          <div
            className="devocional-clase-content"
            dangerouslySetInnerHTML={{ __html: d.aplicacion }}
          />
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-10 flex flex-col sm:flex-row gap-3 items-center justify-center border-t border-calm-line pt-8 flex-wrap">
        <a href={`/peticiones?oracion=${encodeURIComponent(d.title)}`} className="flex items-center justify-center gap-2 bg-calm-sage text-calm-paper font-sans font-bold text-[12px] px-6 py-3 rounded-full shadow-lg hover:bg-calm-ink transition-all">
          🙏 Orar esta Intercesión
        </a>
        <button onClick={async () => {
          setCompleted(true);
          if (user) { const me = await base44.auth.me(); if (me) await base44.auth.updateMe({ points: (me.points||0)+10, streak: (me.streak||0)+1 }); }
          toast.success("¡Devocional completado! +10 Puntos de Fe");
        }} className={`flex items-center justify-center gap-2 font-sans font-bold text-[12px] px-6 py-3 rounded-full transition-all ${completed ? 'bg-green-600 text-on-primary' : 'bg-calm-sand/60 text-calm-muted border border-calm-line hover:border-calm-sage'}`}>
          <CheckCircle size={14} /> {completed ? 'Completado' : 'Marcar Completado'}
        </button>
        <button onClick={async () => {
          setDownloadingPdf(true);
          try {
            const res = await base44.functions.invoke('exportDevocionalPDF', { devocionalId: d.id });
            const a = document.createElement('a'); a.href = res.data.pdfDataUrl; a.download = res.data.filename; a.click();
            toast.success('PDF descargado');
          } catch { toast.error('No pudimos preparar el PDF. Inténtalo nuevamente.'); }
          setDownloadingPdf(false);
        }} disabled={downloadingPdf} aria-label="Descargar este devocional en PDF" className="flex items-center justify-center gap-2 bg-calm-sand/60 text-calm-muted font-sans font-bold text-[12px] px-6 py-3 rounded-full border border-calm-line hover:border-calm-sage transition-all disabled:opacity-50">
          <FileDown size={14} /> {downloadingPdf ? 'Preparando PDF...' : 'Descargar PDF'}
        </button>
      </div>

      {/* Private Notes */}
      <DevocionalPrivateNotes devocionalId={d.id} devocionalTitle={d.title} />

      {/* Comments */}
      <div className="mt-10 pt-8 border-t border-calm-line">
        <h3 className="font-serif font-bold text-[18px] text-calm-ink mb-5 flex items-center gap-2">
          <MessageSquare size={18} className="text-calm-sage" /> Comentarios ({comentarios.length})
        </h3>
        {user ? (
          <div className="flex gap-3 mb-6">
            <div className="w-9 h-9 rounded-full bg-calm-sage/20 flex-shrink-0 overflow-hidden border border-calm-sage/30">
              {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <User size={16} className="m-auto mt-1.5 text-calm-sage" />}
            </div>
            <div className="flex-1 relative">
              <textarea value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Comparte tu reflexión..." className="w-full bg-calm-sand/60 border border-calm-line rounded-xl px-4 py-3 font-sans text-[13px] text-calm-ink focus:outline-none focus:border-calm-sage resize-none" rows="2" />
              <button onClick={handlePostComment} disabled={!newComment.trim() || sendingComment} className="absolute bottom-2.5 right-2.5 bg-calm-sage hover:bg-calm-ink text-calm-paper p-2 rounded-full disabled:opacity-40 transition-colors">
                <Send size={13} />
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[12px] font-sans text-calm-muted bg-calm-sand/60 p-3 rounded-xl border border-calm-line mb-6 text-center">Inicia sesión para comentar.</p>
        )}
        <div className="space-y-3">
          {comentarios.map(com => (
            <div key={com.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-calm-sand flex-shrink-0 overflow-hidden">
                {com.user_avatar ? <img src={com.user_avatar} className="w-full h-full object-cover" /> : <User size={14} className="m-auto mt-1.5 text-calm-muted" />}
              </div>
              <div className="flex-1 bg-calm-sand/60 p-4 rounded-xl border border-calm-line">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-sans font-bold text-[12px] text-calm-ink">{com.user_name}</span>
                  <span className="font-sans text-[9px] text-calm-muted">{new Date(com.date).toLocaleDateString()}</span>
                </div>
                <p className="font-serif text-[13px] text-calm-muted leading-relaxed mb-2">{com.text}</p>
                <button disabled={com._optimistic} aria-busy={!!com._optimistic} onClick={() => handleLikeComment(com)} className={`flex items-center gap-1 text-[10px] font-sans font-bold transition-colors ${com.liked_by?.includes(user?.email) ? 'text-red-400' : 'text-calm-muted hover:text-red-400'}`}>
                  <Heart size={12} className={com.liked_by?.includes(user?.email) ? 'fill-red-400' : ''} /> {com.likes > 0 ? com.likes : ''}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}