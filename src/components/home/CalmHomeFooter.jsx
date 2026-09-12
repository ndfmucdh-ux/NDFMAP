import { Link } from 'react-router-dom';
import { BRAND_ASSETS, BRAND_NAMES } from '@/lib/brandAssets';
import { useLanguage } from '@/context/LanguageContext';

export default function CalmHomeFooter() {
  const { t } = useLanguage();
  return (
    <footer className="hidden border-t border-calm-line bg-calm-sand font-body text-calm-ink lg:block">
      <div className="mx-auto max-w-6xl px-10 py-12">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-10">
          <div className="justify-self-start"><p className="font-display text-2xl">{BRAND_NAMES.church}</p><p className="mt-2 text-xs uppercase tracking-[0.16em] text-calm-muted">Michigan Campus</p></div>
          <div className="h-20 w-px bg-calm-line" aria-hidden="true" />
          <div className="justify-self-end text-right"><img src={BRAND_ASSETS.awakenRegular} alt={BRAND_NAMES.network} className="ml-auto h-20 w-64 object-contain object-right" /><p className="mt-2 text-xs text-calm-muted">{t('footer.network')}</p></div>
        </div>
        <nav aria-label={t('footer.navigation')} className="mt-10 flex items-center justify-center gap-8 border-t border-calm-line pt-7 text-sm">
          <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/red-ucdh">{BRAND_NAMES.network}</Link>
          <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/onboarding">{t('footer.visit')}</Link>
          <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/donaciones">{t('footer.give')}</Link>
          <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/perfil">{t('footer.profile')}</Link>
        </nav>
        <p className="mt-6 text-center text-xs text-calm-muted">© {new Date().getFullYear()} {BRAND_NAMES.church}. {t('footer.rights')}</p>
      </div>
    </footer>
  );
}