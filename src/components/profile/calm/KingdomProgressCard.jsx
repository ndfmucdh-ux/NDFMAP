import { useQuery } from '@tanstack/react-query';
import { GraduationCap, ExternalLink } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useTx from '@/components/conectar/useTx';
import ProfileCard from './ProfileCard';
import KingdomProgramCard from './KingdomProgramCard';

const CAMPUS_URL = 'https://kingdomuniversities.com';

export default function KingdomProgressCard() {
  const tx = useTx();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['kingdom-progress'],
    queryFn: async () => (await base44.functions.invoke('getKingdomProgress', {})).data,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const programs = data?.programs || [];

  const action = (
    <a href={CAMPUS_URL} target="_blank" rel="noopener noreferrer" aria-label={tx('Abrir campus', 'Open campus')}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-calm-line text-calm-muted hover:border-calm-sage hover:text-calm-sage">
      <ExternalLink size={16} />
    </a>
  );

  return (
    <ProfileCard icon={GraduationCap} eyebrow="Kingdom University" title={tx('Mi progreso académico', 'My academic progress')} action={action}>
      {isLoading && <div className="h-40 animate-pulse rounded-2xl bg-calm-sand" />}
      {isError && <p className="font-body text-sm text-calm-muted">{tx('No pudimos cargar tu progreso ahora. Inténtalo más tarde.', 'We could not load your progress right now. Try again later.')}</p>}
      {!isLoading && !isError && programs.length === 0 && (
        <div className="rounded-2xl bg-calm-bg p-5 text-center">
          <p className="font-body text-sm text-calm-muted">{tx('Aún no tienes cursos inscritos con este correo.', 'You have no courses enrolled with this email yet.')}</p>
          <a href={CAMPUS_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-calm-sage px-5 font-body text-sm font-semibold text-calm-paper">
            {tx('Explorar programas', 'Explore programs')}
          </a>
        </div>
      )}
      <div className="space-y-4">
        {programs.map(p => <KingdomProgramCard key={p.slug} program={p} />)}
      </div>
    </ProfileCard>
  );
}