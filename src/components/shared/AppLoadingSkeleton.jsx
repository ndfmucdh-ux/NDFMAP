import { useLanguage } from '@/context/LanguageContext';

export default function AppLoadingSkeleton({ label }) {
  const { t } = useLanguage();
  const message = label || t('common.preparing');
  return (
    <div className="fixed inset-0 bg-ndfm-dark px-6 pt-[calc(env(safe-area-inset-top)+2rem)]" role="status" aria-live="polite" aria-busy="true">
      <div className="mx-auto max-w-5xl animate-pulse motion-reduce:animate-none">
        <div className="mx-auto h-10 w-36 rounded-full bg-ndfm-gold/10" />
        <div className="mx-auto mt-20 h-14 w-3/4 max-w-xl rounded-2xl bg-white/[0.08]" />
        <div className="mx-auto mt-5 h-4 w-1/2 max-w-sm rounded-full bg-white/[0.05]" />
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => <div key={item} className="h-44 rounded-3xl border border-white/[0.06] bg-white/[0.03]" />)}
        </div>
      </div>
      <span className="sr-only">{message}</span>
    </div>
  );
}