import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Award } from "lucide-react";

export default function UserBadgesDisplay({ userEmail }) {
  const [badges, setBadges] = useState([]);
  const [allBadges, setAllBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userEmail) return;
    Promise.all([
      base44.entities.UserBadge.filter({ user_email: userEmail }, "-created_date", 500),
      base44.entities.Badge.list("-created_date", 100)
    ]).then(([userBadges, all]) => {
      const enriched = userBadges.map(ub => {
        const badge = all.find(b => b.id === ub.badge_id);
        return { ...ub, badge };
      }).filter(ub => ub.badge);
      setBadges(enriched);
      setAllBadges(all);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [userEmail]);

  if (loading) return null;
  if (allBadges.length === 0) return null;

  return (
    <div className="bg-black/20 border border-white/5 rounded-3xl p-6">
      <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2 text-white">
        <Award size={18} className="text-ndfm-gold" /> Mis Insignias
      </h3>
      {badges.length === 0 ? (
        <div className="text-center py-4">
          <p className="font-sans text-[12px] text-white/40 mb-2">Aún no has ganado insignias.</p>
          <p className="font-sans text-[11px] text-white/30">Completa devocionales, rutas y sirve para desbloquearlas.</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {badges.map(ub => (
            <div key={ub.id} className="flex flex-col items-center gap-1.5 bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-2xl p-3 min-w-[80px] hover:border-ndfm-gold/50 transition-colors group">
              <span className="text-[28px] group-hover:scale-110 transition-transform">{ub.badge?.icon || "⭐"}</span>
              <span className="font-sans text-[10px] font-bold text-white text-center leading-tight">{ub.badge?.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Locked badges */}
      {allBadges.length > badges.length && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <p className="font-sans text-[10px] text-white/30 mb-3 uppercase tracking-wider font-bold">Próximas insignias por desbloquear</p>
          <div className="flex flex-wrap gap-2">
            {allBadges
              .filter(b => !badges.find(ub => ub.badge_id === b.id))
              .slice(0, 6)
              .map(b => (
                <div key={b.id} className="flex items-center gap-2 bg-white/5 border border-white/8 rounded-xl px-3 py-2 opacity-50">
                  <span className="text-[16px] grayscale">{b.icon || "⭐"}</span>
                  <span className="font-sans text-[10px] text-white/40">{b.name}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}