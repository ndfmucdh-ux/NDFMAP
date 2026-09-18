import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { CheckCircle2, Star, BookOpen, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function DailyDevotionalWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [devocional, setDevocional] = useState(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // Fetch today's devotional (assuming the latest published is today's)
    base44.entities.Devocional.filter({ published: true }, "-created_date", 1)
      .then(res => {
        if (res.length > 0) {
          setDevocional(res[0]);
          // Check if user has completed today
          if (user) {
             const today = new Date().toISOString().split('T')[0];
             const lastCompleted = localStorage.getItem(`dev_completed_${user.id}_${res[0].id}`);
             if (lastCompleted === today) setCompleted(true);
          }
        }
      }).catch(() => {});
  }, [user]);

  const handleComplete = async () => {
    if (!user) {
      toast.error("Inicia sesión para ganar puntos por tu lectura diaria.");
      return;
    }
    try {
      await base44.auth.updateMe({ points: (user.points || 0) + 10, streak: (user.streak || 0) + 1 });
      setCompleted(true);
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`dev_completed_${user.id}_${devocional.id}`, today);
      toast.success("¡Devocional completado! Has ganado 10 Puntos de Fe y aumentado tu racha.");
    } catch(e) {
      toast.error("Error al guardar el progreso.");
    }
  };

  if (!devocional) return null;

  return (
    <section className="py-4 lg:py-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
      <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-[2rem] p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden flex flex-col lg:flex-row gap-8 items-center">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-ndfm-gold/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex-1 w-full relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border border-ndfm-gold/30">
              PLAN DEVOCIONAL DIARIO
            </span>
            <span className="font-sans text-[12px] text-white/50">{devocional.fecha || devocional.dia || "Hoy"}</span>
          </div>
          
          <h2 className="font-serif font-bold text-white text-[24px] md:text-[28px] mb-3 leading-tight">{devocional.title}</h2>
          
          {devocional.versiculo && (
            <blockquote className="border-l-2 border-ndfm-gold pl-4 font-serif italic text-white/70 text-[15px] leading-relaxed mb-5">
              "{devocional.versiculo}"
            </blockquote>
          )}
          
          <div className="bg-black/30 p-4 rounded-xl border border-white/5 mb-6">
            <h4 className="font-sans font-bold text-ndfm-gold text-[12px] uppercase tracking-wider mb-2 flex items-center gap-2"><Star size={14}/> Acción Práctica</h4>
            <div className="font-serif text-white/60 text-[14px] line-clamp-2" dangerouslySetInnerHTML={{ __html: devocional.aplicacion || "Aplica esta palabra hoy orando y compartiendo con alguien lo que el Padre te habló." }} />
          </div>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={handleComplete} 
              disabled={completed}
              className={`flex items-center justify-center gap-2 font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all ${completed ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-ndfm-gold text-ndfm-dark shadow-gold hover:bg-ndfm-gold-light'}`}
            >
              <CheckCircle2 size={16} /> {completed ? 'Completado Hoy' : 'Marcar como Completado (+10 Pts)'}
            </button>
            <button onClick={() => navigate(`/devocionales?id=${devocional.id}`)} className="flex items-center justify-center gap-2 font-sans font-bold text-[13px] text-white bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-full transition-all">
              Leer Reflexión Completa <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {devocional.image_url && (
          <div className="w-full lg:w-1/3 h-[250px] lg:h-[300px] rounded-2xl overflow-hidden shrink-0 relative z-10 border border-white/10 shadow-2xl">
            <img src={devocional.image_url} alt="Devocional" className="w-full h-full object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}