import { Link } from 'react-router-dom';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import MasLinkCard from '@/components/mas/MasLinkCard';
import { MAS_SECTIONS } from '@/components/mas/masSections';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole, isLeaderRole } from '@/lib/roles';
import useTx from '@/components/conectar/useTx';

/** "Más" hub: account, church, leadership (by role) and admin (restricted) in one place. */
export default function MasHub() {
  const { user } = useAuth();
  const tx = useTx();
  const allowed = s => !s.access || (s.access === 'admin' ? isAdminRole(user) : isLeaderRole(user) || isAdminRole(user));
  return (
    <SpaceFrame eyebrow="Más" eyebrowEn="More" title="Todo lo tuyo, en orden." titleEn="Everything yours, in order." description="Tu perfil, tus recursos, la vida de la iglesia y las herramientas de tu equipo." descriptionEn="Your profile, your resources, church life, and your team’s tools.">
      <main className="mx-auto max-w-6xl space-y-12 px-5 pb-16 lg:px-10">
        {user && (
          <div className="card-soft flex items-center gap-4 bg-gradient-to-br from-calm-paper to-calm-sand p-5 sm:p-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-calm-sage/20 font-display text-3xl text-calm-sage">
              {user.avatar_url ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" /> : (user.full_name || user.email || '?').charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="font-body text-xs uppercase tracking-widest text-calm-accent">{tx('Bienvenido', 'Welcome')}</p>
              <p className="truncate font-display text-3xl leading-tight text-calm-ink">{user.full_name || user.email}</p>
              <p className="truncate font-body text-sm text-calm-muted">{tx('Gracia y paz para ti.', 'Grace and peace to you.')}</p>
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <Link to="/perfil" className="btn-primary">{tx('Editar perfil', 'Edit profile')}</Link>
          <Link to="/perfil" className="btn-secondary">{tx('Administrar configuración', 'Manage settings')}</Link>
          <Link to="/donaciones" className="btn-highlight">{tx('Dar ahora', 'Give now')}</Link>
        </div>
        {MAS_SECTIONS.filter(allowed).map(section => (
          <section key={section.id} aria-labelledby={`mas-${section.id}`}>
            <h2 id={`mas-${section.id}`} className="font-display text-3xl text-calm-ink sm:text-4xl">{tx(section.label, section.labelEn)}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map(item => <MasLinkCard key={item.href + item.label} item={item} />)}
            </div>
          </section>
        ))}
      </main>
    </SpaceFrame>
  );
}