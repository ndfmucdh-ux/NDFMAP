import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import useTx from '@/components/conectar/useTx';

const greetingFor = (hour, tx) => hour < 12 ? tx('Buenos días,', 'Good morning,') : hour < 19 ? tx('Buenas tardes,', 'Good afternoon,') : tx('Buenas noches,', 'Good evening,');

/** Live greeting: follows the clock and the profile name the member chose. */
export default function useGreeting() {
  const { user } = useAuth();
  const tx = useTx();
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const tick = () => setHour(new Date().getHours());
    const id = setInterval(tick, 30000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, []);
  const name = (user?.profile_name || user?.full_name || '').trim().split(/\s+/).slice(0, 2).join(' ') || tx('Amado(a)', 'Beloved');
  return { greeting: greetingFor(hour, tx), name };
}