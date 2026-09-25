import { Navigate, useLocation } from 'react-router-dom';
import { canonicalSpaceUrl } from '@/components/remodel/spaceRoutes';
import PageNotFound from '@/lib/PageNotFound';
import * as Pages from './lazyPages';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';

const RETIRED_COMMUNITY_ROUTES = new Set(['/chat', '/testimonios', '/testimonios-multimedia', '/muro-de-fe', '/directorio', '/miembros']);

export default function RouteRenderer({ route }) {
  const location = useLocation();
  const { user } = useAuth();
  const current = location.pathname + location.search + location.hash;
  const canonical = canonicalSpaceUrl(current);
  if (canonical !== current) return <Navigate to={canonical} replace />;
  if (route.redirectTo) return <Navigate to={route.redirectTo} replace />;
  if (RETIRED_COMMUNITY_ROUTES.has(route.path) && !isAdminRole(user)) return <Navigate to="/comunidad" replace />;

  const Page = Pages[route.page];
  return Page ? <Page /> : <PageNotFound />;
}