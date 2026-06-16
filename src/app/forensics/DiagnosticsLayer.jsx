import RouteHealthCheck from '@/app/routing/RouteHealthCheck';
import ProductionReadinessCheck from './ProductionReadinessCheck';

export default function DiagnosticsLayer() {
  if (!import.meta.env.DEV) return null;

  return (
    <>
      <RouteHealthCheck />
      <ProductionReadinessCheck />
    </>
  );
}