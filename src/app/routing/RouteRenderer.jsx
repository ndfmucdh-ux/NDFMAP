import { Navigate } from 'react-router-dom';
import PageNotFound from '@/lib/PageNotFound';
import * as Pages from './lazyPages';

export default function RouteRenderer({ route }) {
  if (route.redirectTo) return <Navigate to={route.redirectTo} replace />;

  const Page = Pages[route.page];
  return Page ? <Page /> : <PageNotFound />;
}