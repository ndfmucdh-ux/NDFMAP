import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { useLanguage } from '@/context/LanguageContext';

export default function ProductionGuard() {
  const { t } = useLanguage();
  const [isOffline, setIsOffline] = useState(() => typeof navigator !== "undefined" && !navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleError = (event) => {
      console.error("Unhandled app error:", event.error || event.message);
    };
    const handleRejection = (event) => {
      console.error("Unhandled promise rejection:", event.reason);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[80] flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-300/25 bg-ndfm-deeper/95 px-4 py-2 font-sans text-xs font-semibold text-amber-100 shadow-2xl backdrop-blur-xl"
    >
      <WifiOff className="h-4 w-4" aria-hidden="true" />
      {t('offline.message')}
    </div>
  );
}