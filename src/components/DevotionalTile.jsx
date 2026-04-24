import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { CheckCircle2, BookOpen, ChevronRight, Flame, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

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
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        whileHover={{ scale: 1.008, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } }}
        className="relative border border-white/[0.05] rounded-2xl lg:rounded-[2.5rem] overflow-hidden shadow-[0_12px_48px_rgba(0,0,0,0.12),0_4px_20px_rgba(209,171,92,0.04)] group hover:border-ndfm-gold/20 hover:shadow-[0_16px_64px_rgba(0,0,0,0.16),0_8px_32px_rgba(209,171,92,0.08)] transition-all duration-600"
      >
        {/* Full background image with ken-burns */}
        <div className="absolute inset-0">
          <img src={bgImage} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0806]/92 via-[#0A0806]/78 to-[#0A0806]/50" />
          {/* Animated gold shimmer */}
          <div className="absolute top-0 -left-full w-1/3 h-full bg-gradient-to-r from-transparent via-ndfm-gold/10 to-transparent skew-x-12 group-hover:left-[200%] transition-all duration-[1.5s] ease-out" />
        </div>
        {/* Top gold accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold/60 to-transparent" />
        
        <div className="relative z-10 p-7 md:p-9">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <motion.span
              animate={{ boxShadow: ["0 0 0px rgba(209,171,92,0)", "0 0 12px rgba(209,171,92,0.4)", "0 0 0px rgba(209,171,92,0)"] }}
              transition={{ repeat: Infinity, duration: 2.5 }}
              className="bg-ndfm-gold/90 text-ndfm-dark font-sans font-bold text-[9px] uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1"
            >
              <Sparkles size={10} /> DEVOCIONAL DE HOY
            </motion.span>
            {streak > 0 && (
              <span className="bg-gradient-to-r from-orange-500/80 to-amber-500/80 text-white font-sans font-bold text-[9px] px-2.5 py-1 rounded-full flex items-center gap-1 shadow-[0_0_8px_rgba(245,158,11,0.3)]">
                <Flame size={10} /> {streak} días racha
              </span>
            )}
          </div>
          
          <h3 className="font-serif font-bold text-white text-[18px] md:text-[23px] leading-tight mb-2.5 line-clamp-2 group-hover:text-ndfm-gold-light transition-colors duration-400">{devocional.title}</h3>
          
          {devocional.versiculo && (
            <p className="font-serif italic text-ndfm-gold/45 text-[12px] leading-relaxed line-clamp-1 mb-4">
              "{devocional.versiculo}"
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            {completed ? (
              <motion.span
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1.5 bg-gradient-to-r from-green-500/80 to-emerald-500/80 text-white font-sans font-bold text-[11px] px-4 py-2 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.3)]"
              >
                <CheckCircle2 size={14} /> Completado +10 pts
              </motion.span>
            ) : (
              <motion.button
                onClick={handleComplete}
                whileTap={{ scale: 0.95 }}
                animate={{ boxShadow: ["0 4px 16px rgba(209,171,92,0.2)", "0 4px 24px rgba(209,171,92,0.5)", "0 4px 16px rgba(209,171,92,0.2)"] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="flex items-center gap-1.5 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[11px] px-5 py-2.5 rounded-full hover:from-ndfm-gold-light hover:to-amber-400 transition-all"
              >
                <Sparkles size={13} /> Completar (+10 pts)
              </motion.button>
            )}
            <motion.button
              onClick={() => navigate(`/devocionales?id=${devocional.id}`)}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm text-white font-sans font-bold text-[11px] px-4 py-2.5 rounded-full border border-ndfm-gold/25 hover:border-ndfm-gold/60 hover:bg-ndfm-gold/10 transition-all"
            >
              <BookOpen size={13} /> Leer <ChevronRight size={12} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}