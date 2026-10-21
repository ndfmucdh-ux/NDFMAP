import { Navigate, useLocation } from 'react-router-dom';
import { canonicalSpaceUrl } from '@/components/remodel/spaceRoutes';
import PageNotFound from '@/lib/PageNotFound';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';
import * as Pages from './lazyPages';

const ADMIN_PATHS = ['/admin', '/leaders-hub', '/leaders-dashboard', '/lumina', '/people-crm', '/tareas', '/multi-campus', '/multi-site', '/casas-de-vida', '/casa-dashboard'];

export default function RouteRenderer({ route }) {
  const location = useLocation();
  const { user } = useAuth();
  const current = location.pathname + location.search + location.hash;
  const canonical = canonicalSpaceUrl(current);
  if (canonical !== current) return <Navigate to={canonical} replace />;
  if (route.redirectTo) return <Navigate to={route.redirectTo} replace />;

  if (ADMIN_PATHS.some(p => location.pathname.startsWith(p)) && !isAdminRole(user)) return <Navigate to="/home" replace />;

  const Page = Pages[route.page];
  return Page ? <Page /> : <PageNotFound />;
}