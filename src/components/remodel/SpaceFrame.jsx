import Nav from '@/components/Nav';
import CalmHomeFooter from '@/components/home/CalmHomeFooter';
import { Link } from 'react-router-dom';

export default function SpaceFrame({ title, description, eyebrow = 'Nación de Fe', children }) {
  return <div className="calm-space no-global-pad">
    <Nav />
    <div className="max-w-6xl mx-auto px-5 lg:px-10 pt-7 pb-8">
      <Link to="/home" className="inline-flex min-h-11 items-center text-sm text-calm-muted hover:underline">← Página principal</Link>
      <p className="text-xs uppercase tracking-widest text-calm-sage mt-4 mb-3">{eyebrow}</p>
      <h1 className="font-display text-5xl sm:text-6xl font-normal leading-tight">{title}</h1>
      {description && <p className="text-calm-muted text-base leading-relaxed max-w-2xl mt-4">{description}</p>}
    </div>
    {children}
    <CalmHomeFooter />
  </div>;
}