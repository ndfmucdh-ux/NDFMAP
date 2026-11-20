import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { CheckCircle2, ArrowUpRight, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DevotionalTile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [devocional, setDevocional] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    // One devotional per local day: day 0 = newest, then rotates back through older ones.
    base44.entities.Devocional.filter({ published: true }, "-created_date", 60)
      .then(res => {
        if (res.length > 0) {
          const now = new Date();
          const dayNumber = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
          const pick = res[dayNumber % res.length];
          setDevocional(pick);
          if (user) {
            const today = new Date().toISOString().split('T')[0];
            const lastCompleted = localStorage.getItem(`dev_completed_${user.id}_${pick.id}`);
            if (lastCompleted === today) setCompleted(true);
          }
        }
      }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const handleComplete = async () => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    if (isCompleting || completed) return;
    const today = new Date().toISOString().split('T')[0];
    setCompleted(true);
    setIsCompleting(true);
    localStorage.setItem(`dev_completed_${user.id}_${devocional.id}`, today);
    try {
      await base44.auth.updateMe({ points: (user.points || 0) + 10, streak: (user.streak || 0) + 1 });
    } catch {
      localStorage.removeItem(`dev_completed_${user.id}_${devocional.id}`);
      setCompleted(false);
    } finally {
      setIsCompleting(false);
    }
  };

  if (!devocional && loading) {
    return <div role="status" aria-label="Cargando devocional" className="h-full min-h-[22rem] rounded-2xl border border-calm-line bg-calm-paper animate-pulse motion-reduce:animate-none" />;
  }
  if (!devocional) return null;

  const streak = user?.streak || 0;
  const bgImage = devocional.image_url || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&q=80";

  return (
    <button type="button" onClick={() => navigate(`/devocionales?id=${devocional.id}`)} className="gold-glow relative flex aspect-[16/7] w-full flex-col justify-end overflow-hidden rounded-2xl bg-black p-5 text-left md:aspect-auto md:h-full">
      <img src={bgImage} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover grayscale" style={{ objectPosition: 'center 25%' }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" aria-hidden="true" />
      <span className="relative z-10 font-body text-[11px] uppercase tracking-widest text-ndfm-gold">Devocional del día</span>
      <h3 className="relative z-10 mt-1 font-display text-xl font-medium normal-case tracking-normal leading-tight text-[#FAF5EB] line-clamp-2">{devocional.title}</h3>
    </button>
  );
}