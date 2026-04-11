import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Shield, Check, X, Eye, MessageSquare, AlertTriangle, Filter } from "lucide-react";

export default function ModerationPanel() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pendiente");

  const loadItems = async () => {
    setLoading(true);
    const data = await base44.entities.ModerationQueue.filter(
      filter === "all" ? {} : { status: filter },
      "-created_date",
      50
    );
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { loadItems(); }, [filter]);

  const handleAction = async (item, action) => {
    await base44.entities.ModerationQueue.update(item.id, {
      status: action,
      reviewed_by: user.email
    });

    // If approved, update the original content
    if (action === "aprobado" && item.content_type === "testimonio") {
      await base44.entities.Testimonio.update(item.content_id, { aprobado: true });
    }
    if (action === "aprobado" && item.content_type === "testimonio_video") {
      await base44.entities.TestimonioVideo.update(item.content_id, { aprobado: true });
    }

    // If rejected, optionally delete
    if (action === "rechazado") {
      // Keep original but mark in moderation queue
    }

    loadItems();
  };

  const getTypeLabel = (type) => {
    const labels = {
      testimonio: "Testimonio",
      comentario: "Comentario",
      testimonio_video: "Video",
      mensaje_chat: "Chat",
      peticion: "Petición"
    };
    return labels[type] || type;
  };

  const getTypeColor = (type) => {
    const colors = {
      testimonio: "bg-green-500/15 text-green-400",
      comentario: "bg-blue-500/15 text-blue-400",
      testimonio_video: "bg-purple-500/15 text-purple-400",
      mensaje_chat: "bg-cyan-500/15 text-cyan-400",
      peticion: "bg-rose-500/15 text-rose-400"
    };
    return colors[type] || "bg-white/5 text-white/50";
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Filter size={16} className="text-white/40" />
        {["pendiente", "aprobado", "rechazado", "all"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`font-sans text-[11px] font-bold px-4 py-2 rounded-full border transition-all ${
              filter === f ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/50 border-white/10 hover:border-white/30"
            }`}
          >
            {f === "all" ? "Todos" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-ndfm-surface rounded-2xl border border-white/5">
          <Shield size={40} className="text-white/15 mx-auto mb-4" />
          <p className="font-serif text-white/40 text-[16px]">
            {filter === "pendiente" ? "No hay contenido pendiente de revisión." : "No hay elementos con este filtro."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="bg-ndfm-surface border border-white/8 rounded-xl p-5 hover:border-ndfm-gold/20 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`font-sans text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${getTypeColor(item.content_type)}`}>
                      {getTypeLabel(item.content_type)}
                    </span>
                    <span className={`font-sans text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                      item.status === "pendiente" ? "bg-yellow-500/15 text-yellow-400" :
                      item.status === "aprobado" ? "bg-green-500/15 text-green-400" :
                      "bg-red-500/15 text-red-400"
                    }`}>
                      {item.status}
                    </span>
                    <span className="font-sans text-[10px] text-white/30">
                      {new Date(item.created_date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-sans text-[13px] text-white/80 leading-relaxed line-clamp-3 mb-2">
                    {item.content_preview || "Sin vista previa disponible"}
                  </p>
                  <p className="font-sans text-[11px] text-white/40">
                    Por: {item.author_name || item.author_email || "Anónimo"}
                    {item.reviewed_by && <span> • Revisado por: {item.reviewed_by}</span>}
                  </p>
                </div>

                {item.status === "pendiente" && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAction(item, "aprobado")}
                      className="p-2.5 bg-green-500/15 hover:bg-green-500 text-green-400 hover:text-white rounded-xl transition-colors"
                      title="Aprobar"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => handleAction(item, "rechazado")}
                      className="p-2.5 bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white rounded-xl transition-colors"
                      title="Rechazar"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}