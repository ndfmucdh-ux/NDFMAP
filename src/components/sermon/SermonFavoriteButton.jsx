import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Heart, BookmarkPlus } from "lucide-react";
import { toast } from "sonner";

export default function SermonFavoriteButton({ sermonId, variant = "icon" }) {
  const [isFav, setIsFav] = useState(false);
  const [favId, setFavId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth.isAuthenticated().then(async (a) => {
      if (a) {
        const me = await base44.auth.me();
        const favs = await base44.entities.SermonFavorite.filter({ sermon_id: sermonId, user_email: me.email }, "-created_date", 1);
        if (favs.length > 0) { setIsFav(true); setFavId(favs[0].id); }
      }
    }).catch(() => {});
  }, [sermonId]);

  const toggle = async () => {
    setLoading(true);
    const me = await base44.auth.me();
    if (isFav && favId) {
      await base44.entities.SermonFavorite.delete(favId);
      setIsFav(false); setFavId(null);
      toast("Removido de Mis Estudios");
    } else {
      const created = await base44.entities.SermonFavorite.create({ sermon_id: sermonId, user_email: me.email });
      setIsFav(true); setFavId(created.id);
      toast("Guardado en Mis Estudios ⭐");
    }
    setLoading(false);
  };

  if (variant === "pill") {
    return (
      <button onClick={(e) => { e.stopPropagation(); toggle(); }} disabled={loading}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all border ${
          isFav
            ? "bg-rose-500/15 border-rose-500/25 text-rose-400"
            : "bg-white/[0.03] border-white/[0.06] text-white/40 hover:border-white/15"
        }`}
      >
        <Heart size={10} className={isFav ? "fill-current" : ""} />
        {isFav ? "Guardado" : "Guardar"}
      </button>
    );
  }

  return (
    <button onClick={(e) => { e.stopPropagation(); toggle(); }} disabled={loading}
      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
        isFav ? "bg-rose-500/20 text-rose-400" : "bg-white/5 text-white/30 hover:text-rose-400 hover:bg-rose-500/10"
      }`}
    >
      <Heart size={14} className={isFav ? "fill-current" : ""} />
    </button>
  );
}