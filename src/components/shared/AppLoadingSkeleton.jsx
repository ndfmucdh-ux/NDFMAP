import { useLanguage } from '@/context/LanguageContext';

/** Full-screen boot skeleton: dark on the landing page, the app's own surface everywhere else. */
export default function AppLoadingSkeleton({ label }) {
  const { t } = useLanguage();
  const message = label || t('common.preparing');
  const landing = window.location.pathname === '/';
  const surface = landing ? 'bg-ndfm-dark' : 'bg-calm-bg';
  const bar = landing ? 'bg-white/[0.08]' : 'bg-calm-sand';
  const card = landing ? 'border-white/[0.06] bg-white/[0.03]' : 'border-calm-line bg-calm-paper';
  return (
    <div className={`fixed inset-0 ${surface} px-6 pt-[calc(env(safe-area-inset-top)+2rem)]`} role="status" aria-live="polite" aria-busy="true">
      <div className="mx-auto max-w-5xl animate-pulse motion-reduce:animate-none">
        <div className={`mx-auto h-10 w-36 rounded-full ${bar}`} />
        <div className={`mx-auto mt-20 h-14 w-3/4 max-w-xl rounded-2xl ${bar}`} />
        <div className={`mx-auto mt-5 h-4 w-1/2 max-w-sm rounded-full ${bar}`} />
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => <div key={item} className={`h-44 rounded-3xl border ${card}`} />)}
        </div>
      </div>
      <span className="sr-only">{message}</span>
    </div>
  );
}