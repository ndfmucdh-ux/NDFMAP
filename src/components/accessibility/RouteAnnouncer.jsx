import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getRouteTitle } from "@/lib/routeMetadata";
import { useLanguage } from '@/context/LanguageContext';
import { localizeLabel } from '@/i18n/translations';

export default function RouteAnnouncer() {
  const { pathname } = useLocation();
  const { t, lang } = useLanguage();
  const [message, setMessage] = useState("");

  useEffect(() => {
    const title = localizeLabel(getRouteTitle(pathname), lang);
    document.title = `${title} | NDFM`;
    setMessage("");

    const announce = window.setTimeout(() => {
      setMessage(`${title} — ${t('a11y.routeLoaded')}`);
      // Never pull focus out of an open pop-up: that closes it (e.g. a class being read).
      if (!document.querySelector('[role="dialog"], [aria-modal="true"]')) document.getElementById("main-content")?.focus({ preventScroll: true });
    }, 80);

    return () => window.clearTimeout(announce);
  }, [pathname, lang, t]);

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {message}
    </div>
  );
}