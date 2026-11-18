import { Route, Routes } from 'react-router-dom';
import PageNotFound from '@/lib/PageNotFound';
import { routeDefinitions } from './routeDefinitions';
import RouteRenderer from './RouteRenderer';
import lazyWithRetry from '@/lib/lazyWithRetry';
const SPACE_PAGES = {
  '/': lazyWithRetry(() => import('@/pages/Landing')),
  '/home': lazyWithRetry(() => import('@/pages/Home')),
  '/login': lazyWithRetry(() => import('@/pages/Login')),
  '/register': lazyWithRetry(() => import('@/pages/Register')),
  '/forgot-password': lazyWithRetry(() => import('@/pages/ForgotPassword')),
  '/reset-password': lazyWithRetry(() => import('@/pages/ResetPassword')),
  '/crecer': lazyWithRetry(() => import('@/pages/CrecerHub')),
  '/oracion': lazyWithRetry(() => import('@/pages/OracionHub')),
  '/calendario': lazyWithRetry(() => import('@/pages/EventosHub')),
  '/mensajes': lazyWithRetry(() => import('@/pages/MensajesPage')),
  '/primeros-pasos': lazyWithRetry(() => import('@/pages/PrimerosPasosPage')),
  '/mentoria': lazyWithRetry(() => import('@/pages/MentoriaHub')),
  '/mas': lazyWithRetry(() => import('@/pages/MasHub')),
  '/nacion-kids': lazyWithRetry(() => import('@/pages/SuperKids')),
  '/next-gen': lazyWithRetry(() => import('@/pages/YouthVerse')),
  '/generacion-de-fe': lazyWithRetry(() => import('@/pages/GeneracionDeFe')),
  '/next-level': lazyWithRetry(() => import('@/pages/NextLevel')),
  '/k-mens': lazyWithRetry(() => import('@/pages/HijosDelRey')),
  '/k-womens': lazyWithRetry(() => import('@/pages/HijasDelRey')),
  '/para-ti/:category': lazyWithRetry(() => import('@/pages/ParaTi')),
  '/descubrir': lazyWithRetry(() => import('@/pages/Descubrir')),
  '/estudio': lazyWithRetry(() => import('@/pages/CentroEstudio')),
};

export default function AppRoutes() {
  return (
    <Routes>
      {Object.entries(SPACE_PAGES).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
      {routeDefinitions.filter(route => !SPACE_PAGES[route.path]).map((route) => (
        <Route key={route.path} path={route.path} element={<RouteRenderer route={route} />} />
      ))}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}