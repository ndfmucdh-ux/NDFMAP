import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const routeLabels = {
  "/": "Home",
  "/calendario": "Calendar",
  "/peticiones": "Prayer Requests",
  "/biblia": "Bible",
  "/devocionales": "Devotionals",
  "/donaciones": "Giving",
  "/perfil": "Profile",
  "/comunidad": "Community",
  "/admin/centro": "Admin Center",
};

function titleFromPath(pathname) {
  if (routeLabels[pathname]) return routeLabels[pathname];
  return pathname
    .replace(/^\//, "")
    .split("/")
    .filter(Boolean)
    .map(part => part.replace(/-/g, " "))
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" — ") || "Page";
}

export default function RouteAnnouncer() {
  const { pathname } = useLocation();
  const [message, setMessage] = useState("");

  useEffect(() => {
    const title = titleFromPath(pathname);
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