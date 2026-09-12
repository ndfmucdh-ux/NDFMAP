import { useState, useEffect } from "react";
import { Flame, CheckCircle2, Trophy } from "lucide-react";
import { useEmbeddedSpace } from '@/components/remodel/EmbeddedSpaceContext';
import { useLanguage } from '@/context/LanguageContext';

export default function MinistryDailyQuest({ ministryId, questTitle, questTitleEn, questDescription, questDescriptionEn, xpReward = 50 }) {
  const embedded = useEmbeddedSpace();
  const { lang } = useLanguage();
  const title = lang === 'en' ? questTitleEn || questTitle : questTitle;
  const description = lang === 'en' ? questDescriptionEn || questDescription : questDescription;
  const storageKey = `quest_${ministryId}_${new Date().toDateString()}`;
  const streakKey = `streak_${ministryId}`;
  const [completed, setCompleted] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    setCompleted(localStorage.getItem(storageKey) === "done");
    setStreak(parseInt(localStorage.getItem(streakKey) || "0", 10));
  }, []);

  const handleComplete = () => {
    localStorage.setItem(storageKey, "done");
    const newStreak = streak + 1;
    localStorage.setItem(streakKey, String(newStreak));
    setStreak(newStreak);
    setCompleted(true);
  };

  if (embedded) return <details className="border border-calm-line rounded-xl px-4 py-3 text-calm-ink"><summary className="cursor-pointer min-h-11 flex items-center text-sm">{lang === 'en' ? 'Today’s practice' : 'Práctica de hoy'} · {title}</summary><p className="text-sm text-calm-muted my-3">{description}</p>{completed ? <p role="status" className="text-sm text-calm-sage">{lang === 'en' ? 'Completed' : 'Completada'}</p> : <button onClick={handleComplete} className="text-sm min-h-11 underline">{lang === 'en' ? 'Mark as completed' : 'Marcar como completada'}</button>}</details>;
  return (
    <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl p-6 flex items-center gap-5">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500/20 to-ndfm-gold/10 flex items-center justify-center shrink-0">
        <Flame size={28} className="text-orange-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="font-sans font-bold text-white text-[14px]">{title}</h4>
          {streak >= 7 && <span className="text-[10px] bg-ndfm-gold/20 text-ndfm-gold px-2 py-0.5 rounded-full font-bold">×2 XP</span>}
        </div>
        <p className="font-sans text-white/45 text-[12px] leading-snug">{description}</p>
        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center gap-1">
            <Flame size={12} className="text-orange-400" />
            <span className="font-sans text-[11px] text-orange-400 font-bold">{streak} {lang === 'en' ? 'days' : 'días'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Trophy size={12} className="text-ndfm-gold" />
            <span className="font-sans text-[11px] text-ndfm-gold font-bold">+{streak >= 7 ? xpReward * 2 : xpReward} XP</span>
          </div>
        </div>
      </div>
      {completed ? (
        <CheckCircle2 size={28} className="text-emerald-400 shrink-0" />
      ) : (
        <button onClick={handleComplete} className="shrink-0 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2.5 rounded-xl active:scale-95 transition-transform">
          {lang === 'en' ? 'Complete' : '¡Completar!'}
        </button>
      )}
    </div>
  );
}