import { Share2, Eye, Edit2, Users, Trash2, Tag } from "lucide-react";

const CATEGORY_COLORS = {
  nota: "bg-blue-500/20 text-blue-400",
  devocional: "bg-purple-500/20 text-purple-400",
  recurso: "bg-green-500/20 text-green-400",
  reporte: "bg-orange-500/20 text-orange-400",
  lista: "bg-cyan-500/20 text-cyan-400",
  otro: "bg-white/10 text-white/50"
};

const CATEGORY_LABELS = {
  nota: "Nota", devocional: "Devocional", recurso: "Recurso",
  reporte: "Reporte", lista: "Lista", otro: "Otro"
};

export default function SharedItemCard({ item, userEmail, onShare, onEdit, onDelete }) {
  const isOwner = item.owner_email === userEmail;
  const myShare = (item.shared_with || []).find(s => s.email === userEmail);
  const canEdit = isOwner || myShare?.role === "editor";
  const sharedCount = (item.shared_with || []).length;

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 hover:border-ndfm-gold/20 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.otro}`}>
              {CATEGORY_LABELS[item.category] || "Otro"}
            </span>
            {isOwner && <span className="font-sans text-[8px] text-ndfm-gold bg-ndfm-gold/10 px-1.5 py-0.5 rounded-full">Propietario</span>}
            {!isOwner && myShare && (
              <span className="font-sans text-[8px] text-white/40 bg-white/5 px-1.5 py-0.5 rounded-full">
                {myShare.role === "editor" ? "Editor" : "Viewer"}
              </span>
            )}
          </div>
          <h4 className="font-serif font-bold text-white text-[15px] leading-tight truncate">{item.title}</h4>
          {item.description && <p className="font-sans text-[11px] text-white/40 mt-0.5 line-clamp-2">{item.description}</p>}
        </div>
      </div>

      {item.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {item.tags.map((t, i) => (
            <span key={i} className="font-sans text-[9px] text-ndfm-gold/60 bg-ndfm-gold/8 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <Tag size={7} /> {t}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <div className="flex items-center gap-1.5 text-white/25 font-sans text-[10px]">
          <Users size={10} /> {sharedCount} persona{sharedCount !== 1 ? "s" : ""}
          {item.owner_name && <span className="ml-1">· {item.owner_name}</span>}
        </div>
        <div className="flex items-center gap-1">
          {canEdit && (
            <button onClick={() => onEdit(item)} className="p-1.5 text-white/30 hover:text-ndfm-gold transition-colors rounded-lg hover:bg-white/5">
              <Edit2 size={13} />
            </button>
          )}
          <button onClick={() => onShare(item)} className="p-1.5 text-white/30 hover:text-ndfm-gold transition-colors rounded-lg hover:bg-white/5">
            <Share2 size={13} />
          </button>
          {isOwner && (
            <button onClick={() => onDelete(item)} className="p-1.5 text-white/30 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5">
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}