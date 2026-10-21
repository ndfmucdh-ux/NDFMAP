import { Link } from 'react-router-dom';
import { FileText, Share2, NotebookPen, Compass, ChevronRight } from 'lucide-react';
import useTx from '@/components/conectar/useTx';

export default function ProfileShortcuts({ onExplore }) {
  const tx = useTx();
  const items = [
    { icon: NotebookPen, label: tx('Mis notas espirituales', 'My spiritual notes'), to: '/notas' },
    { icon: FileText, label: tx('Mis envíos y registros', 'My submissions'), to: '/mis-envios' },
    { icon: Share2, label: tx('Datos compartidos', 'Shared data'), to: '/shared-data' },
  ];
  const row = 'flex min-h-14 w-full items-center gap-3 px-4 text-left font-body text-[15px] text-calm-ink transition-colors hover:bg-calm-bg';

  return (
    <nav aria-label={tx('Accesos rápidos', 'Shortcuts')} className="divide-y divide-calm-line overflow-hidden rounded-3xl border border-calm-line bg-calm-paper">
      {items.map(({ icon: Icon, label, to }) => (
        <Link key={to} to={to} className={row}>
          <Icon size={18} className="text-calm-sage" /><span className="flex-1">{label}</span><ChevronRight size={16} className="text-calm-muted" />
        </Link>
      ))}
      <button onClick={onExplore} className={`${row} lg:hidden`}>
        <Compass size={18} className="text-calm-sage" /><span className="flex-1">{tx('Explorar NDFM', 'Explore NDFM')}</span><ChevronRight size={16} className="text-calm-muted" />
      </button>
    </nav>
  );
}