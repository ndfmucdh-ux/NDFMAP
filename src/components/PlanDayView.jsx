import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Lock, CheckCircle, ChevronRight, BookOpen } from "lucide-react";
import NaturalVoicePlayer from "./NaturalVoicePlayer";
import PlanVerseInsights from "./reading/PlanVerseInsights";
import { useLanguage } from "@/context/LanguageContext";
import { Link } from "react-router-dom";
import { linkifyReadings } from "@/components/reading/linkifyReadings";

function parseDays(content, totalDays) {
  // Split content by day markers (### Día X, **Día X:**, Día X:, etc.)
  const dayRegex = /(?:###\s*)?(?:\*\*)?D[ií]a\s*(\d+)[\s:—–-]/gi;
  const parts = [];
  let lastIndex = 0;
  let match;
  const matches = [];
  
  const text = content || "";
  while ((match = dayRegex.exec(text)) !== null) {
    matches.push({ index: match.index, day: parseInt(match[1]) });
  }

  if (matches.length === 0) {
    // No day markers found, return single block
    return [{ day: 1, content: text }];
  }

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : text.length;
    parts.push({ day: matches[i].day, content: text.slice(start, end).trim() });
  }

  // Add intro if content before first day
  if (matches[0].index > 50) {
    parts.unshift({ day: 0, content: text.slice(0, matches[0].index).trim(), isIntro: true });
  }

  return parts;
}

export default function PlanDayView({ plan, progress, onCompleteDay }) {
  const days = parseDays(plan.content, plan.duration_days);
  const completedDays = progress?.completed_days || [];
  const currentDay = progress?.current_day || 1;
  const [viewDay, setViewDay] = useState(null);
  const { t, lang } = useLanguage();

  // Find which day to show
  const activeDayContent = viewDay !== null
    ? days.find(d => d.day === viewDay)
    : days.find(d => d.day === currentDay) || days[0];

  const mdComponents = {
    blockquote: ({ children }) => <div className="bg-ndfm-gold/8 border-l-4 border-ndfm-gold rounded-r-2xl p-5 mb-6">{children}</div>,
    h3: ({ children }) => <h3 className="font-serif font-black text-ndfm-gold text-[17px] mt-6 mb-3 pb-2 border-b border-ndfm-gold/15">{String(children)}</h3>,
    p: ({ children }) => <p className="font-serif text-white/80 text-[14px] leading-[1.8] mb-4">{children}</p>,
    strong: ({ children }) => <strong className="text-ndfm-gold font-bold">{children}</strong>,
    em: ({ children }) => <em className="text-white/60 italic">{children}</em>,
    ul: ({ children }) => <ul className="space-y-2 mb-6 list-none">{children}</ul>,
    ol: ({ children }) => <ol className="space-y-2 mb-6 list-none">{children}</ol>,
    li: ({ children }) => (
      <li className="flex items-start gap-2 bg-white/3 border border-white/5 rounded-xl px-4 py-3 transition-colors">
        <span className="w-5 h-5 rounded-full bg-ndfm-gold/15 text-ndfm-gold flex items-center justify-center shrink-0 mt-0.5 font-sans font-bold text-[10px]">✓</span>
        <span className="font-sans text-white/75 text-[13px] leading-relaxed">{children}</span>
      </li>
    ),
    hr: () => <div className="my-6 border-t border-white/8" />,
    a: ({ href, children }) => href?.startsWith('/')
      ? <Link to={href} className="inline-flex min-h-11 items-center rounded-full bg-ndfm-gold/15 px-3 font-sans text-[13px] font-bold text-ndfm-gold underline-offset-2 hover:underline">{children}</Link>
      : <a href={href} target="_blank" rel="noopener noreferrer" className="text-ndfm-gold underline">{children}</a>,
  };

  return (
    <div className="space-y-6">
      {/* Day Timeline */}
      <div className="overflow-x-auto pb-3 -mx-2 px-2">
        <div className="flex gap-2 min-w-max">
          {Array.from({ length: plan.duration_days }, (_, i) => i + 1).map(day => {
            const done = completedDays.includes(day);
            const isCurrent = day === currentDay && !progress?.completed;
            const isLocked = !done && day > currentDay && !progress?.completed;
            const isViewing = (viewDay !== null ? viewDay : currentDay) === day;
            const hasContent = days.some(d => d.day === day);

            return (
              <button
                key={day}
                onClick={() => {
                  if (!isLocked || progress?.completed) setViewDay(day);
                }}
                disabled={isLocked && !progress?.completed}
                aria-current={isViewing ? 'step' : undefined}
                aria-label={t('plans.day', { day })}
                className={`relative flex flex-col items-center gap-1 min-w-[52px] min-h-11 py-2 px-1 rounded-xl transition-all ${
                  isViewing
                    ? "bg-ndfm-gold/20 border-2 border-ndfm-gold shadow-lg"
                    : done
                    ? "bg-green-500/10 border border-green-500/30"
                    : isCurrent
                    ? "bg-ndfm-gold/10 border border-ndfm-gold/40 animate-pulse"
                    : isLocked
                    ? "bg-white/3 border border-white/5 opacity-40"
                    : "bg-white/5 border border-white/8 hover:border-white/20"
                }`}
              >
                {done ? (
                  <CheckCircle size={16} className="text-green-400" />
                ) : isLocked && !progress?.completed ? (
                  <Lock size={14} className="text-white/30" />
                ) : (
                  <BookOpen size={14} className={isCurrent ? "text-ndfm-gold" : "text-white/50"} />
                )}
                <span className={`font-sans text-[10px] font-bold ${isViewing ? "text-ndfm-gold" : done ? "text-green-400" : "text-white/50"}`}>
                  {t('plans.day', { day })}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Day Content */}
      {activeDayContent && (
        <div className="bg-white/3 border border-white/8 rounded-2xl p-5 md:p-7">
          <div className="mb-5">
            <NaturalVoicePlayer
              title={`${plan.title} - ${t('plans.day', { day: activeDayContent.day })}`}
              text={activeDayContent.content}
              compact={true}
              label={t('plans.listen')}
            />
          </div>
          {lang === 'en' && <p className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-sans text-[11px] text-white/60">{t('reading.sourceNotice')}</p>}
          <div lang="es">
            <ReactMarkdown components={mdComponents}>
              {linkifyReadings(activeDayContent.content)}
            </ReactMarkdown>
          </div>

          <PlanVerseInsights plan={plan} day={activeDayContent.day} content={activeDayContent.content} />

          {/* Complete Day Button — show for current or any unlocked incomplete day */}
          {progress && !progress.completed && !completedDays.includes(activeDayContent.day) && activeDayContent.day <= currentDay && !activeDayContent.isIntro && (
            <button
              onClick={() => onCompleteDay(plan, activeDayContent.day)}
              disabled={progress._optimistic}
              aria-busy={!!progress._optimistic}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3.5 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all"
            >
              <CheckCircle size={16} aria-hidden="true" /> {progress._optimistic ? (lang === 'en' ? 'Saving…' : 'Guardando…') : t('plans.completeDay', { day: activeDayContent.day })}
            </button>
          )}

          {/* Completed message + Next Day Button — always show after completion */}
          {completedDays.includes(activeDayContent.day) && !activeDayContent.isIntro && (
            <div className="mt-4 space-y-3">
              <div className="text-center">
                <span className="inline-flex items-center gap-2 bg-green-500/10 text-green-400 font-sans text-[11px] font-bold px-4 py-2 rounded-full border border-green-500/20">
                  <CheckCircle size={12} aria-hidden="true" /> {t('plans.dayDone')}
                </span>
              </div>
              {activeDayContent.day < plan.duration_days && !progress?.completed && (
                <button
                  onClick={() => setViewDay(activeDayContent.day + 1)}
                  className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-4 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all"
                >
                  {t('plans.nextDay')} <ChevronRight size={18} aria-hidden="true" />
                </button>
              )}
              {activeDayContent.day < plan.duration_days && progress?.completed && (
                <button
                  onClick={() => setViewDay(activeDayContent.day + 1)}
                  className="w-full flex items-center justify-center gap-2 bg-ndfm-gold/15 text-ndfm-gold font-sans font-bold text-[13px] py-3.5 rounded-xl border border-ndfm-gold/30 hover:bg-ndfm-gold/25 transition-all"
                >
                  {t('plans.nextDay')} <ChevronRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Plan completed fully */}
      {progress?.completed && (
        <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-2xl p-6 text-center">
          <div className="text-[32px] mb-3">🎉</div>
          <h4 className="font-serif font-bold text-ndfm-gold text-[18px] mb-2">{t('plans.completedTitle')}</h4>
          <p className="font-sans text-[12px] text-white/60">{t('plans.completedHint')}</p>
        </div>
      )}
    </div>
  );
}