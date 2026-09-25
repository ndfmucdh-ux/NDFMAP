import { Navigate, useLocation } from 'react-router-dom';
export default function MensajesPage() {
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  if (!['mensajes', 'series'].includes(params.get('area'))) params.set('area', 'mensajes');
  return <Navigate to={`/crecer?${params.toString()}${hash}`} replace />;
}