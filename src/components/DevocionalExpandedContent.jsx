import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { BookOpen, Play, Pause, FastForward, Bookmark, QrCode, Share, CheckCircle, MessageSquare, Heart, Send, User } from "lucide-react";

export default function DevocionalExpandedContent({ d, qrData, setQrData }) {
  const { user } = useAuth();
  const [favoritos, setFavoritos] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (user) {
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }).then(setFavoritos).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    base44.entities.DevocionalComentario.filter({ devocional_id: d.id }, "-date", 100).then(setComentarios).catch(() => {});
    return () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
  }, [d.id]);

  const toggleTTS = () => {
    if (!('speechSynthesis' in window)) return alert("Tu navegador no soporta Text-to-Speech.");
    if (isPlaying) { window.speechSynthesis.pause(); setIsPlaying(false); }
    else {
      if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); setIsPlaying(true); }
      else {
        const text = new DOMParser().parseFromString(d.reflexion || "", 'text/html').body.textContent || "";
        const utt = new SpeechSynthesisUtterance((d.title || "") + ". " + text);
        utt.lang = 'es-ES'; utt.rate = playbackRate; utt.onend = () => setIsPlaying(false);
        window.speechSynthesis.speak(utt); setIsPlaying(true);
      }
    }
  };

  const changePlaybackRate = () => {
    const next = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(next);
    if (isPlaying) { window.speechSynthesis.cancel(); setIsPlaying(false); }
  };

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
    if (!user || !newComment.trim()) return;
    setSendingComment(true);
    const c = await base44.entities.DevocionalComentario.create({
      devocional_id: d.id, user_email: user.email, user_name: user.profile_name || user.full_name || "Usuario",
      user_avatar: user.avatar_url || "", text: newComment, date: new Date().toISOString(), likes: 0, liked_by: []
    });
    setComentarios([c, ...comentarios]); setNewComment(""); setSendingComment(false);
  };

  const handleLikeComment = async (com) => {
    if (!user) return;
    const liked = com.liked_by?.includes(user.email);
    const updated = await base44.entities.DevocionalComentario.update(com.id, {
      likes: liked ? com.likes - 1 : com.likes + 1,
      liked_by: liked ? com.liked_by.filter(e => e !== user.email) : [...(com.liked_by || []), user.email]
    });
    setComentarios(comentarios.map(c => c.id === com.id ? updated : c));
  };

  const isFav = favoritos.find(f => f.devocional_id === d.id);

  return (
    <div className="px-6 md:px-10 py-8 md:py-10">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3 bg-ndfm-gold/10 border border-ndfm-gold/20 p-2 px-3 rounded-full">
          <button onClick={toggleTTS} className="w-9 h-9 rounded-full bg-ndfm-gold text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md">
            {isPlaying ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current ml-0.5" />}
          </button>
          <span className="font-sans font-bold text-[10px] text-ndfm-gold uppercase tracking-wider">Audio</span>
          <div className="w-px h-5 bg-ndfm-gold/30" />
          <button onClick={changePlaybackRate} className="text-ndfm-gold font-sans font-bold text-[11px] flex items-center gap-1">
            <FastForward size={12} /> {playbackRate}x
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleToggleFavorito} className={`p-2 rounded-full transition-colors ${isFav ? 'bg-ndfm-gold text-white' : 'bg-white/5 text-white/50 hover:text-ndfm-gold border border-white/10'}`}>
            <Bookmark size={16} className={isFav ? 'fill-white' : ''} />
          </button>
          <button onClick={() => setQrData({ url: `${window.location.origin}/devocionales?id=${d.id}`, title: d.title })} className="p-2 bg-white/5 text-white/50 hover:text-ndfm-gold border border-white/10 rounded-full transition-colors">
            <QrCode size={16} />
          </button>
          <button onClick={() => {
            if (navigator.share) navigator.share({ title: d.title, url: `${window.location.origin}/devocionales?id=${d.id}` }).catch(() => {});
            else { navigator.clipboard.writeText(`${window.location.origin}/devocionales?id=${d.id}`); alert("Enlace copiado"); }
          }} className="p-2 bg-white/5 text-white/50 hover:text-ndfm-gold border border-white/10 rounded-full transition-colors">
            <Share size={16} />
          </button>
        </div>
      </div>

      {/* Subtitulo */}
      {d.subtitulo && <p className="font-serif italic text-white/50 text-[16px] mb-6">{d.subtitulo}</p>}

      {/* Versículo */}
      {d.versiculo && (
        <div className="bg-ndfm-gold/8 border-l-4 border-ndfm-gold rounded-r-2xl p-6 mb-8">
          <p className="font-sans font-bold text-[11px] text-ndfm-gold uppercase tracking-widest mb-2">📖 Versículo Clave</p>
          <p className="font-serif italic text-white/80 text-[16px] leading-relaxed">{d.versiculo}</p>
        </div>
      )}

      {/* Reflexion — rendered as rich HTML with styled sections */}
      <div className="devocional-content max-w-none">
        <div
          className="prose prose-invert prose-lg prose-headings:font-serif prose-headings:text-ndfm-gold prose-headings:border-b prose-headings:border-ndfm-gold/15 prose-headings:pb-3 prose-headings:mt-10 prose-headings:mb-4 prose-p:font-serif prose-p:text-white/80 prose-p:text-[15px] prose-p:leading-[1.9] prose-p:mb-6 prose-strong:text-ndfm-gold prose-blockquote:bg-ndfm-gold/8 prose-blockquote:border-l-ndfm-gold prose-blockquote:rounded-r-2xl prose-blockquote:p-6 prose-blockquote:not-italic prose-li:text-white/75 prose-a:text-ndfm-gold max-w-none"
          dangerouslySetInnerHTML={{ __html: d.reflexion }}
        />
      </div>

      {/* Aplicacion */}
      {d.aplicacion && (
        <div className="mt-10 bg-ndfm-gold/5 rounded-2xl p-8 border border-ndfm-gold/15">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex items-center justify-center">
              <BookOpen size={16} className="text-ndfm-gold" />
            </div>
            <h3 className="font-serif font-bold text-[20px] text-ndfm-gold">Aplicación Práctica</h3>
          </div>
          <div className="font-serif text-white/70 text-[15px] leading-relaxed" dangerouslySetInnerHTML={{ __html: d.aplicacion }} />
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-10 flex flex-col sm:flex-row gap-3 items-center justify-center border-t border-white/8 pt-8">
        <a href={`/peticiones?oracion=${encodeURIComponent(d.title)}`} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
          🙏 Orar esta Intercesión
        </a>
        <button onClick={async () => {
          setCompleted(true);
          if (user) { const me = await base44.auth.me(); if (me) await base44.auth.updateMe({ points: (me.points||0)+10, streak: (me.streak||0)+1 }); }
          alert("¡Devocional completado! +10 Puntos de Fe");
        }} className={`flex items-center justify-center gap-2 font-sans font-bold text-[12px] px-6 py-3 rounded-full transition-all ${completed ? 'bg-green-500 text-white' : 'bg-white/5 text-white/60 border border-white/10 hover:border-ndfm-gold/30'}`}>
          <CheckCircle size={14} /> {completed ? 'Completado' : 'Marcar Completado'}
        </button>
      </div>

      {/* Comments */}
      <div className="mt-10 pt-8 border-t border-white/8">
        <h3 className="font-serif font-bold text-[18px] text-white mb-5 flex items-center gap-2">
          <MessageSquare size={18} className="text-ndfm-gold" /> Comentarios ({comentarios.length})
        </h3>
        {user ? (
          <div className="flex gap-3 mb-6">
            <div className="w-9 h-9 rounded-full bg-ndfm-gold/20 flex-shrink-0 overflow-hidden border border-ndfm-gold/30">
              {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <User size={16} className="m-auto mt-1.5 text-ndfm-gold" />}
            </div>
            <div className="flex-1 relative">
              <textarea value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Comparte tu reflexión..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 font-sans text-[13px] text-white focus:outline-none focus:border-ndfm-gold resize-none" rows="2" />
              <button onClick={handlePostComment} disabled={!newComment.trim() || sendingComment} className="absolute bottom-2.5 right-2.5 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark p-2 rounded-full disabled:opacity-40 transition-colors">
                <Send size={13} />
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[12px] font-sans text-white/40 bg-white/5 p-3 rounded-xl border border-white/5 mb-6 text-center">Inicia sesión para comentar.</p>
        )}
        <div className="space-y-3">
          {comentarios.map(com => (
            <div key={com.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex-shrink-0 overflow-hidden">
                {com.user_avatar ? <img src={com.user_avatar} className="w-full h-full object-cover" /> : <User size={14} className="m-auto mt-1.5 text-white/40" />}
              </div>
              <div className="flex-1 bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-sans font-bold text-[12px] text-white/80">{com.user_name}</span>
                  <span className="font-sans text-[9px] text-white/30">{new Date(com.date).toLocaleDateString()}</span>
                </div>
                <p className="font-serif text-[13px] text-white/60 leading-relaxed mb-2">{com.text}</p>
                <button onClick={() => handleLikeComment(com)} className={`flex items-center gap-1 text-[10px] font-sans font-bold transition-colors ${com.liked_by?.includes(user?.email) ? 'text-red-400' : 'text-white/30 hover:text-red-400'}`}>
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