import { Link } from 'react-router-dom';
import { Settings } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import ProfileCard from './ProfileCard';

export default function AdminShortcutsCard() {
  const tx = useTx();
  const links = [
    [tx('Centro admin', 'Admin center'), '/admin/centro'], [tx('Eventos', 'Events'), '/admin/planificador'],
    [tx('Reportes', 'Reports'), '/admin/reportes'], [tx('Crecimiento', 'Growth'), '/admin/crecimiento'],
    [tx('Formularios', 'Forms'), '/formularios'], [tx('Encuestas', 'Surveys'), '/encuestas'],
  ];
  return (
    <ProfileCard icon={Settings} title={tx('Administración', 'Administration')}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {links.map(([label, to]) => (
          <Link key={to} to={to} className="flex min-h-12 items-center justify-center rounded-2xl border border-calm-line bg-calm-bg px-3 text-center font-body text-sm font-semibold text-calm-ink hover:border-calm-sage hover:text-calm-sage">{label}</Link>
        ))}
      </div>
    </ProfileCard>
  );
}