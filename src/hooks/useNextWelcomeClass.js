import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/** The next real "Primeros Pasos" class on the calendar, or null when none is scheduled. */
export default function useNextWelcomeClass() {
  const today = new Date().toISOString().split('T')[0];
  return useQuery({
    queryKey: ['next-welcome-class', today],
    queryFn: async () => {
      const upcoming = await base44.entities.Evento.filter({ date: { $gte: today } }, 'date', 100);
      return upcoming.find(e => /primeros\s*pasos|clase de bienvenida/i.test(e.title || '')) || null;
    },
    staleTime: 300000,
  });
}