import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { CheckCircle2, BookOpen, ChevronRight, Flame, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DevotionalTile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [devocional, setDevocional] = useState(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    base44.entities.Devocional.filter({ published: true }, "-created_date", 1)
      .then(res => {
        if (res.length > 0) {
          setDevocional(res[0]);
          if (user) {
            const today = new Date().toISOString().split('T')[0];
            const lastCompleted = localStorage.getItem(`dev_completed_${user.id}_${res[0].id}`);
            if (lastCompleted === today) setCompleted(true);
          }
        }
      }).catch(() => {});
  }, [user]);

  const handleComplete = async () => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    await base44.auth.updateMe({ points: (user.points || 0) + 10, streak: (user.streak || 0) + 1 });
    setCompleted(true);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`dev_completed_${user.id}_${devocional.id}`, today);
  };

  if (!devocional) return null;

  const streak = user?.streak || 0;
  const bgImage = devocional.image_url || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&q=80";

  return (
    <section className="py-3 lg:py-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="relative border border-[rgba(209,171,92,0.3)] rounded-2xl lg:rounded-[2rem] overflow-hidden shadow-xl">
        {/* Full background image */}
        <div className="absolute inset-0">
          <img src={bgImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0806]/90 via-[#0A0806]/75 to-[#0A0806]/50" />
        </div>
        
        <div className="relative z-10 p-5 md:p-7">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="bg-ndfm-gold/90 text-ndfm-dark font-sans font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full">
              DEVOCIONAL DE HOY
            </span>
            {streak > 0 && (
              <span className="bg-orange-500/80 text-white font-sans font-bold text-[9px] px-2.5 py-1 rounded-full flex items-center gap-1">
                <Flame size={10} /> {streak} días racha
              </span>
            )}
          </div>
          
          <h3 className="font-serif font-bold text-white text-[17px] md:text-[20px] leading-tight mb-1.5 line-clamp-2">{devocional.title}</h3>
          
          {devocional.versiculo && (
            <p className="font-serif italic text-white/60 text-[12px] leading-relaxed line-clamp-1 mb-3">
              "{devocional.versiculo}"
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {completed ? (
              <span className="flex items-center gap-1.5 bg-green-500/80 text-white font-sans font-bold text-[11px] px-4 py-2 rounded-full">
                <CheckCircle2 size={14} /> Completado +10 pts
              </span>
            ) : (
              <button onClick={handleComplete}
                className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                <Sparkles size={13} /> Completar (+10 pts)
              </button>
            )}
            <button onClick={() => navigate(`/devocionales?id=${devocional.id}`)}
              className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white font-sans font-bold text-[11px] px-4 py-2 rounded-full border border-white/20 hover:border-ndfm-gold/40 transition-all">
              <BookOpen size={13} /> Leer <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}