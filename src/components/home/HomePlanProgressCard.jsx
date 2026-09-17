import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import CalmSpaceCard from '@/components/home/CalmSpaceCard';

export default function HomePlanProgressCard() {
  const { user } = useAuth();
  const { data: progress } = useQuery({
    queryKey: ['home-plan-progress', user?.email],
    enabled: !!user?.email,
    queryFn: async () => (await base44.entities.PlanLecturaProgreso.filter({ user_email: user.email, completed: false }, '-updated_date', 1))[0] || null,
    staleTime: 300000,
  });
  const to = progress ? '/planes-lectura?plan=' + encodeURIComponent(progress.plan_id) : '/planes-lectura';
  const detail = progress ? `${progress.plan_title} · Día ${progress.current_day}` : 'Comienza un plan';
  return <CalmSpaceCard to={to} tile={{ label: 'Plan de lectura' }} detail={detail} />;
}