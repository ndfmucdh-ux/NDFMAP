import { useState } from "react";
import { Heart, MessageCircle, Check, Trash2, Shield, ChevronDown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import moment from "moment";
import useTx from "@/components/conectar/useTx";
import MuroComments from "./MuroComments";
import PrivateImage from "@/components/shared/PrivateImage";
import useOptimisticRecords from '@/hooks/useOptimisticRecords';

export default function MuroPostCard({ post, user, isAdmin, onLike, onApprove, onDelete }) {
  const tx = useTx();
  const [showComments, setShowComments] = useState(false);
  const { records: comments, setRecords: setComments, createRecord: createComment, isPending: sending } = useOptimisticRecords('TestimonioComentario');
  const [loadingComments, setLoadingComments] = useState(false);
  const liked = user && (post.liked_by || []).includes(user.email);

  const loadComments = async () => {
    setLoadingComments(true);
    setComments(await base44.entities.TestimonioComentario.filter({ testimonio_id: post.id }, "-created_date", 50));
    setLoadingComments(false);
  };
  const toggleComments = () => { if (!showComments) loadComments(); setShowComments(!showComments); };
  const submitComment = async (text) => {
    if (!user || !text.trim()) return null;
    return createComment({ testimonio_id: post.id, user_email: user.email, user_name: user.full_name || user.email, text: text.trim() });
  };

  return (
    <article className={`overflow-hidden rounded-2xl border bg-calm-paper ${post.aprobado ? "border-calm-line" : "border-dashed border-calm-accent"}`}>
      {!post.aprobado && isAdmin && (
        <div className="flex items-center gap-2 border-b border-calm-line bg-calm-sand px-5 py-2 font-body text-xs font-semibold text-calm-accent">
          <Shield size={13} /> {tx("Pendiente de aprobación", "Pending approval")}
        </div>
      )}
      {post.image_url && <PrivateImage src={post.image_url} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />}
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-calm-sand font-body text-sm font-semibold text-calm-sage">{(post.nombre || "A")[0]}</span>
            <div className="min-w-0">
              <p className="truncate font-body text-sm font-semibold text-calm-ink">{post.nombre}</p>
              <p className="font-body text-xs text-calm-muted">{moment(post.created_date).fromNow()} · {post.categoria || "General"}</p>
            </div>
          </div>
          {isAdmin && (
            <div className="flex gap-1">
              {!post.aprobado && <button type="button" onClick={onApprove} aria-label={tx("Aprobar", "Approve")} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-sage hover:bg-calm-sand"><Check size={16} /></button>}
              <button type="button" onClick={onDelete} aria-label={tx("Eliminar", "Delete")} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand hover:text-calm-accent"><Trash2 size={16} /></button>
            </div>
          )}
        </div>
        <p className="font-heading text-lg leading-relaxed text-calm-ink">{post.texto}</p>
        <div className="mt-5 flex items-center gap-5 border-t border-calm-line pt-3">
          <button type="button" onClick={onLike} disabled={post._optimistic} aria-busy={!!post._optimistic} aria-pressed={!!liked} className={`flex min-h-11 items-center gap-1.5 font-body text-sm font-semibold ${liked ? "text-calm-accent" : "text-calm-muted hover:text-calm-accent"}`}>
            <Heart size={17} className={liked ? "fill-current" : ""} /> {post.likes || 0}
          </button>
          <button type="button" onClick={toggleComments} aria-expanded={showComments} className="flex min-h-11 items-center gap-1.5 font-body text-sm font-semibold text-calm-muted hover:text-calm-sage">
            <MessageCircle size={17} /> {tx("Comentarios", "Comments")} <ChevronDown size={14} className={showComments ? "rotate-180" : ""} />
          </button>
        </div>
        {showComments && <MuroComments comments={comments} loading={loadingComments} canComment={!!user} sending={sending} onSubmit={submitComment} />}
      </div>
    </article>
  );
}