import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SpaceFrame from '@/components/remodel/SpaceFrame';
import { useAuth } from '@/lib/AuthContext';
import { isAdminRole } from '@/lib/roles';
import { useLanguage } from '@/context/LanguageContext';

const ADMIN_LINKS = [
  { label: 'Centro de administración', labelEn: 'Admin center', href: '/admin/centro' },
  { label: 'Personas CRM', labelEn: 'People CRM', href: '/people-crm' },
  { label: 'Chat comunitario', labelEn: 'Community chat', href: '/chat' },
  { label: 'Testimonios', labelEn: 'Testimonies', href: '/testimonios' },
  { label: 'Testimonios multimedia', labelEn: 'Video testimonies', href: '/testimonios-multimedia' },
  { label: 'Muro de Fe', labelEn: 'Faith wall', href: '/muro-de-fe' },
  { label: 'Directorio', labelEn: 'Directory', href: '/directorio' },
  { label: 'Miembros', labelEn: 'Members', href: '/miembros' },
  { label: 'Noticias', labelEn: 'News', href: '/noticias' },
];

export default function ComunidadHub() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const en = lang === 'en';
  return (
    <SpaceFrame title="La vida se comparte." titleEn="Life is meant to be shared." eyebrow="Conectar" eyebrowEn="Connect" description="Un lugar para encontrarnos y caminar juntos." descriptionEn="A place to meet and walk together.">
      <main className="mx-auto max-w-6xl px-5 pb-20 lg:px-10">
        <section className="rounded-3xl border border-calm-line bg-calm-paper p-7 sm:p-10">
          <p className="font-body text-xs font-semibold uppercase tracking-widest text-calm-sage">{en ? 'Our community' : 'Nuestra comunidad'}</p>
          <h2 className="mt-3 font-heading text-3xl text-calm-ink sm:text-4xl">{en ? 'There is a place for you here.' : 'Aquí hay un lugar para ti.'}</h2>
          <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-calm-muted">{en ? 'Get to know our church and take the first step toward connecting with others.' : 'Conoce nuestra casa y da el primer paso para conectar con otros.'}</p>
          <Link to="/primeros-pasos" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-calm-sage px-6 py-3 font-body text-sm font-semibold text-calm-paper hover:bg-calm-ink">{en ? 'Get to know us' : 'Conócenos'} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </section>
        {isAdminRole(user) && <section className="mt-10" aria-labelledby="community-admin-heading">
          <h2 id="community-admin-heading" className="font-display text-3xl text-calm-ink">{en ? 'Administration' : 'Administración'}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ADMIN_LINKS.map(item => <Link key={item.href} to={item.href} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-calm-line bg-calm-paper px-5 py-4 font-body text-sm font-semibold text-calm-ink hover:border-calm-sage">{en ? item.labelEn : item.label}<ArrowUpRight size={16} className="shrink-0 text-calm-sage" aria-hidden="true" /></Link>)}
          </div>
        </section>}
      </main>
    </SpaceFrame>
  );
}