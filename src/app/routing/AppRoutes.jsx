import { Route, Routes } from 'react-router-dom';
import PageNotFound from '@/lib/PageNotFound';
import { routeDefinitions } from './routeDefinitions';
import RouteRenderer from './RouteRenderer';

export default function AppRoutes() {
  return (
    <Routes>
      {routeDefinitions.map((route) => (
        <Route key={route.path} path={route.path} element={<RouteRenderer route={route} />} />
      ))}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}