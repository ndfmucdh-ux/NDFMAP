import { Link } from 'react-router-dom';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import MasLinkCard from '@/components/mas/MasLinkCard';
import { MAS_SECTIONS } from '@/components/mas/masSections';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole, isLeaderRole } from '@/lib/roles';
import useTx from '@/components/conectar/useTx';
import useGreeting from '@/components/home/useGreeting';
import ProfileCover from '@/components/profile/calm/ProfileCover';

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
        <div className="gold-glow relative isolate overflow-hidden rounded-3xl border border-[#D9B972]/40 bg-[#0d0c0b] text-center">
          {user && <ProfileCover />}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
          <div className="pointer-events-none relative flex flex-col items-center gap-3 px-5 pb-8 pt-16">
            <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[#D9B972]/60 bg-black/40 font-display text-5xl text-[#D9B972]">
              {user?.avatar_url ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" /> : initial}
            </span>
            <div className="min-w-0">
              <p className="font-body text-xs uppercase tracking-widest text-[#D9B972]">{greeting}</p>
              <p className="font-display text-4xl leading-tight text-[#FAF5EB]">{name}</p>
              <p className="mt-1 font-body text-sm text-[#FAF5EB]/75">{tx('Gracia y paz para ti.', 'Grace and peace to you.')}</p>
            </div>
          </div>
        </div>
        <h1 className="bg-gradient-to-r from-[#F5E8C7] via-[#D9B972] to-[#A6801C] bg-clip-text text-center font-display text-7xl font-medium tracking-wide text-transparent sm:text-8xl" style={{ animation: 'sacredGoldShimmer 6s ease-in-out infinite' }}>{tx('Bóveda', 'Vault')}</h1>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/perfil" className="btn-primary">{tx('Editar perfil', 'Edit profile')}</Link>
          <Link to="/donaciones" className="btn-secondary">{tx('Dar ahora', 'Give now')}</Link>
        </div>
        {MAS_SECTIONS.filter(allowed).map(section => (
          <section key={section.id} aria-labelledby={`mas-${section.id}`}>
            <h2 id={`mas-${section.id}`} className="font-display text-2xl text-calm-gold sm:text-3xl">{tx(section.label, section.labelEn)}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map(item => <MasLinkCard key={item.href + item.label} item={item} />)}
            </div>
          </section>
        ))}
      </main>
    </SpaceFrame>
  );
}