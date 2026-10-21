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
    <article className="relative flex h-full min-h-[14rem] sm:min-h-[16rem] flex-col justify-end overflow-hidden rounded-2xl border border-calm-line bg-calm-paper text-calm-ink">
      <img src={bgImage} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-calm-bg via-calm-bg/70 to-calm-bg/10" aria-hidden="true" />
      <div className="relative z-10 p-5 font-body">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest text-calm-sage">
          <span>Devocional de hoy</span>
          {streak > 0 && <span className="inline-flex items-center gap-1 text-calm-muted normal-case tracking-normal"><Flame size={12} /> {streak} días</span>}
        </div>
        <h3 className="font-heading text-xl font-bold leading-tight sm:text-2xl line-clamp-2">{devocional.title}</h3>
        {devocional.versiculo && <p className="mt-2 text-sm leading-relaxed text-calm-muted line-clamp-2">“{devocional.versiculo}”</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <button onClick={() => navigate(`/devocionales?id=${devocional.id}`)} className="inline-flex min-h-11 items-center gap-1.5 underline decoration-calm-line underline-offset-4 hover:text-calm-sage">Leer devocional <ArrowUpRight size={15} /></button>
          {completed ? (
            <span className="inline-flex min-h-11 items-center gap-1.5 text-calm-sage"><CheckCircle2 size={15} /> Completado</span>
          ) : (
            <button onClick={handleComplete} disabled={isCompleting} className="inline-flex min-h-11 items-center gap-1.5 text-calm-muted hover:text-calm-ink disabled:opacity-60">{isCompleting ? "Guardando…" : "Marcar completado"}</button>
          )}
        </div>
      </div>
    </article>
  );
}