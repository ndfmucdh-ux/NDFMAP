import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { MessageSquare, Send, Heart, Trash2 } from "lucide-react";
import useOptimisticRecords from '@/hooks/useOptimisticRecords';

export default function ClaseComments({ claseId }) {
  const { user, navigateToLogin } = useAuth();
  const { records: comments, setRecords: setComments, createRecord: createComment, updateRecord: updateComment, isPending: sending } = useOptimisticRecords('ClaseComentario');
  const [text, setText] = useState("");

  useEffect(() => {
    base44.entities.ClaseComentario.filter({ clase_id: claseId }, "-created_date", 50)
      .then(setComments).catch(() => {});
  }, [claseId]);

  const handleSend = async () => {
    if (!text.trim() || !user || sending) return;
    const draft = text;
    setText('');
    const saved = await createComment({ clase_id: claseId, user_email: user.email, user_name: user.full_name || user.email.split('@')[0], text: draft.trim() });
    if (!saved) setText(current => current || draft);
  };

  const handleLike = async (comment) => {
    if (!user || comment._optimistic) return;
    const likedBy = comment.liked_by || [];
    const newLikedBy = likedBy.includes(user.email) ? likedBy.filter(e => e !== user.email) : [...likedBy, user.email];
    await updateComment(comment.id, { liked_by: newLikedBy, likes: newLikedBy.length });
  };

  const handleDelete = async (id) => {
    await base44.entities.ClaseComentario.delete(id);
    setComments(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="border-t border-white/8 px-6 md:px-10 py-6">
      <h4 className="font-sans font-bold text-white/90 text-[14px] flex items-center gap-2 mb-4">
        <MessageSquare size={16} className="text-ndfm-gold" />
        Comentarios ({comments.length})
      </h4>

      {!user && (
        <button
          onClick={() => navigateToLogin()}
          className="w-full mb-5 flex items-center justify-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[12px] font-bold py-3 rounded-xl hover:bg-ndfm-gold/20 transition-colors"
        >
          <MessageSquare size={14} /> Inicia sesión para comentar
        </button>
      )}
      {user && (
        <div className="flex gap-3 mb-5">
          <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex items-center justify-center shrink-0 text-ndfm-gold font-sans font-bold text-[11px]">
            {(user.full_name || user.email)[0].toUpperCase()}
          </div>
          <div className="flex-1 flex gap-2">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Comparte tu reflexión..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-[13px] text-white placeholder:text-white/30 focus:border-ndfm-gold/50 outline-none"
            />
            <button
              onClick={handleSend}
              disabled={!text.trim() || sending}
              className="w-10 h-10 rounded-xl bg-ndfm-gold/20 text-ndfm-gold flex items-center justify-center hover:bg-ndfm-gold/30 disabled:opacity-30 transition-colors shrink-0"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {comments.length === 0 && (
          <p className="text-center text-white/25 font-sans text-[12px] py-4">Sé el primero en comentar</p>
        )}
        {comments.map(c => (
          <div key={c.id} className="flex gap-3 group/comment">
            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-white/60 font-sans font-bold text-[10px]">
              {(c.user_name || "?")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-sans text-[12px] font-bold text-white/70">{c.user_name}</span>
                <span className="font-sans text-[10px] text-white/25">{new Date(c.created_date).toLocaleDateString()}</span>
              </div>
              <p className="font-sans text-[13px] text-white/60 leading-relaxed mt-0.5">{c.text}</p>
              <div className="flex items-center gap-3 mt-1.5">
                <button disabled={c._optimistic} aria-busy={!!c._optimistic} onClick={() => handleLike(c)} className="flex items-center gap-1 text-[11px] font-sans text-white/30 hover:text-red-400 transition-colors">
                  <Heart size={12} className={c.liked_by?.includes(user?.email) ? "fill-red-400 text-red-400" : ""} />
                  {(c.likes || 0) > 0 && c.likes}
                </button>
                {user && (user.email === c.user_email || user.role === "admin") && (
                  <button disabled={c._optimistic} onClick={() => handleDelete(c.id)} className="text-white/20 hover:text-red-400 opacity-0 group-hover/comment:opacity-100 transition-all">
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}