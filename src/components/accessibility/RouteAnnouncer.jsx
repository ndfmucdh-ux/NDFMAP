import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getRouteTitle } from "@/lib/routeMetadata";

export default function RouteAnnouncer() {
  const { pathname } = useLocation();
  const [message, setMessage] = useState("");

  useEffect(() => {
    const title = getRouteTitle(pathname);
    document.title = `${title} | NDFM`;
    setMessage("");

    const announce = window.setTimeout(() => {
      setMessage(`${title} page loaded`);
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }, 80);

    return () => window.clearTimeout(announce);
  }, [pathname]);

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {message}
    </div>
  );
}