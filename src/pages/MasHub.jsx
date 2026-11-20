import { Link } from 'react-router-dom';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import MasLinkCard from '@/components/mas/MasLinkCard';
import { MAS_SECTIONS } from '@/components/mas/masSections';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole, isLeaderRole } from '@/lib/roles';
import useTx from '@/components/conectar/useTx';
import useGreeting from '@/components/home/useGreeting';

/** "Vault" hub: greeting card on top, then account, church, leadership (by role) and admin tools. */
export default function MasHub() {
  const { user } = useAuth();
  const tx = useTx();
  const { greeting, name } = useGreeting();
  const allowed = s => !s.access || (s.access === 'admin' ? isAdminRole(user) : isLeaderRole(user) || isAdminRole(user));
  const initial = (user?.profile_name || user?.full_name || user?.email || '?').charAt(0).toUpperCase();
  return (
    <SpaceFrame showHeader={false}>
      <main className="mx-auto max-w-6xl space-y-10 px-5 pb-16 pt-6 lg:px-10">
        <div className="gold-glow relative flex flex-col items-center gap-3 rounded-3xl border border-[#D9B972]/40 bg-gradient-to-br from-calm-paper to-calm-sand px-5 py-8 text-center">
          <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[#D9B972]/60 bg-calm-sand font-display text-5xl text-calm-gold">
            {user?.avatar_url ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" /> : initial}
          </span>
          <div className="min-w-0">
            <p className="font-body text-xs uppercase tracking-widest text-calm-gold">{greeting}</p>
            <p className="font-display text-4xl leading-tight text-calm-ink">{name}</p>
            <p className="mt-1 font-body text-sm text-calm-muted">{tx('Gracia y paz para ti.', 'Grace and peace to you.')}</p>
          </div>
        </div>
        <h1 className="text-center font-display text-6xl font-medium tracking-wide text-calm-ink sm:text-7xl">Vault</h1>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/perfil" className="btn-primary">{tx('Editar perfil', 'Edit profile')}</Link>
          <Link to="/donaciones" className="btn-secondary">{tx('Dar ahora', 'Give now')}</Link>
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