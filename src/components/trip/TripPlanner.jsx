import { useState } from 'react';
import { LocateFixed, Loader2, Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useTx from '@/components/conectar/useTx';
import { calmCard, calmInput, calmPrimary, calmSecondary, calmEyebrow } from '@/components/conectar/connectStyles';
import TripResult from './TripResult';

export default function TripPlanner() {
  const tx = useTx();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trip, setTrip] = useState(null);

  const plan = async (payload) => {
    setLoading(true); setError('');
    try {
      const res = await base44.functions.invoke('planTrip', payload);
      setTrip(res.data);
    } catch (e) {
      setError(e.response?.data?.error || tx('No pudimos calcular la ruta.', 'We could not calculate the route.'));
    } finally { setLoading(false); }
  };

  const locateMe = () => {
    if (!navigator.geolocation) { setError(tx('Tu dispositivo no comparte ubicación. Escribe tu dirección.', 'Location unavailable. Type your address.')); return; }
    setLoading(true); setError('');
    navigator.geolocation.getCurrentPosition(
      (p) => plan({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => { setLoading(false); setError(tx('No pudimos obtener tu ubicación. Escribe tu dirección.', 'Could not get your location. Type your address.')); },
      { timeout: 10000 },
    );
  };

  return (
    <div className="space-y-4">
      <section className={`${calmCard} p-6`}>
        <p className={calmEyebrow}>{tx('Planea tu llegada', 'Plan your arrival')}</p>
        <h2 className="mt-2 font-heading text-2xl">{tx('¿Cuánto tardo en llegar?', 'How long will it take me?')}</h2>
        <p className="mt-2 font-body text-sm text-calm-muted">{tx('Tiempo con tráfico en vivo, clima del día del servicio y a qué hora salir.', 'Live-traffic drive time, service-day weather and when to leave.')}</p>
        <form onSubmit={(e) => { e.preventDefault(); if (address.trim()) plan({ address }); }} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder={tx('Tu dirección o ciudad', 'Your address or city')} className={`${calmInput} flex-1`} aria-label={tx('Tu dirección', 'Your address')} />
          <button type="submit" disabled={loading || !address.trim()} className={calmPrimary}>{loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}{tx('Calcular', 'Calculate')}</button>
        </form>
        <button type="button" onClick={locateMe} disabled={loading} className={`${calmSecondary} mt-3`}><LocateFixed size={16} />{tx('Usar mi ubicación', 'Use my location')}</button>
        {error && <p className="mt-3 font-body text-sm text-red-700" role="alert">{error}</p>}
      </section>
      {trip && <TripResult trip={trip} />}
    </div>
  );
}