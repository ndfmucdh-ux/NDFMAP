import { useState, useEffect } from "react";
import { Heart, MessageCircle, Check, Trash2, Shield, ChevronDown, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import moment from "moment";

export default function MuroPostCard({ post, user, isAdmin, onLike, onApprove, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const liked = user && (post.liked_by || []).includes(user.email);

  const loadComments = async () => {
    setLoadingComments(true);
    const res = await base44.entities.TestimonioComentario.filter({ testimonio_id: post.id }, "-created_date", 50);
    setComments(res);
    setLoadingComments(false);
  };

  const toggleComments = () => {
    if (!showComments) loadComments();
    setShowComments(!showComments);
  };

  const submitComment = async () => {
    if (!newComment.trim() || !user) return;
    await base44.entities.TestimonioComentario.create({
      testimonio_id: post.id,
      user_email: user.email,
      user_name: user.full_name || user.email,
      text: newComment
    });
    setNewComment("");
    loadComments();
  };

  return (
    <div className={`bg-ndfm-surface border rounded-2xl overflow-hidden transition-all ${!post.aprobado ? 'border-amber-500/30' : 'border-white/8'}`}>
      {/* Pending badge */}
      {!post.aprobado && isAdmin && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center gap-2">
          <Shield size={12} className="text-amber-400" />
          <span className="font-sans text-[10px] font-bold text-amber-400">Pendiente de aprobación</span>
        </div>
      )}

      {/* Image */}
      {post.image_url && (
        <div className="h-[200px] overflow-hidden">
          <img src={post.image_url} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="p-5">
        {/* Author */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/30 flex items-center justify-center">
              <span className="font-sans font-bold text-ndfm-gold text-[14px]">{(post.nombre || "A")[0]}</span>
            </div>
            <div>
              <p className="font-sans font-bold text-white text-[13px]">{post.nombre}</p>
              <p className="font-sans text-[10px] text-white/30">{moment(post.created_date).fromNow()} · {post.categoria || "General"}</p>
            </div>
          </div>
          {isAdmin && (
            <div className="flex gap-1.5">
              {!post.aprobado && <button onClick={onApprove} className="w-7 h-7 rounded-full bg-green-500/15 flex items-center justify-center text-green-400 hover:bg-green-500/30"><Check size={13} /></button>}
              <button onClick={onDelete} className="w-7 h-7 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20"><Trash2 size={13} /></button>
            </div>
          )}
        </div>

        {/* Content */}
        <p className="font-serif text-white/80 text-[15px] leading-relaxed mb-4">{post.texto}</p>

        {/* Actions */}
        <div className="flex items-center gap-4 pt-3 border-t border-white/5">
          <button onClick={onLike} className={`flex items-center gap-1.5 font-sans text-[12px] font-bold transition-all ${liked ? 'text-red-400' : 'text-white/35 hover:text-red-400'}`}>
            <Heart size={16} className={liked ? "fill-red-400" : ""} /> {post.likes || 0}
          </button>
          <button onClick={toggleComments} className="flex items-center gap-1.5 font-sans text-[12px] font-bold text-white/35 hover:text-ndfm-gold transition-colors">
            <MessageCircle size={16} /> Comentarios
            <ChevronDown size={12} className={`transition-transform ${showComments ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 pt-3 border-t border-white/5 space-y-3">
            {loadingComments ? (
              <div className="flex justify-center py-3"><div className="w-4 h-4 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
            ) : comments.length === 0 ? (
              <p className="font-sans text-[11px] text-white/25 text-center py-2">Sin comentarios aún</p>
            ) : comments.map(c => (
              <div key={c.id} className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <span className="font-sans font-bold text-white/50 text-[10px]">{(c.user_name || "A")[0]}</span>
                </div>
                <div className="flex-1 bg-black/20 rounded-xl px-3 py-2">
                  <p className="font-sans text-[11px] font-bold text-white/60">{c.user_name}</p>
                  <p className="font-sans text-[12px] text-white/50">{c.text}</p>
                </div>
              </div>
            ))}

            {user && (
              <div className="flex gap-2 pt-1">
                <input value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Escribe un comentario..."
                  onKeyDown={e => e.key === "Enter" && submitComment()}
                  className="flex-1 px-3 py-2.5 bg-black/20 border border-white/8 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
                <button onClick={submitComment} disabled={!newComment.trim()}
                  className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center text-ndfm-gold hover:bg-ndfm-gold/25 disabled:opacity-30">
                  <Send size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}