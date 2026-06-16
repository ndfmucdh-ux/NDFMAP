import { routeMetadata } from '@/app/routing/routeDefinitions';

export { routeMetadata };

export function getRouteTitle(pathname) {
  if (routeMetadata[pathname]) return routeMetadata[pathname];

  const bestMatch = Object.keys(routeMetadata)
    .filter(path => path !== "/" && pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];

  if (bestMatch) return routeMetadata[bestMatch];

  return pathname
    .replace(/^\//, "")
    .split("/")
    .filter(Boolean)
    .map(part => part.replace(/-/g, " "))
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" — ") || "Page";
}