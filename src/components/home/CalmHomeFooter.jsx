import { Link } from 'react-router-dom';
import { BRAND_NAMES } from '@/lib/brandAssets';
import { useLanguage } from '@/context/LanguageContext';
import BrandLockup from '@/components/brand/BrandLockup';

export default function CalmHomeFooter() {
  const { t } = useLanguage();
  return (
    <footer className="hidden border-t border-calm-line bg-calm-bg font-body text-calm-ink lg:block">
      <div className="mx-auto max-w-6xl px-10 py-8">
        <div className="flex flex-wrap items-center justify-between gap-8">
          <BrandLockup compact />
          <nav aria-label={t('footer.navigation')} className="flex flex-wrap items-center gap-7 text-sm">
            <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/onboarding">{t('footer.visit')}</Link>
            <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/donaciones">{t('footer.give')}</Link>
            <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/perfil">{t('footer.profile')}</Link>
            <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/red-ucdh">{t('footer.network')}</Link>
            <Link className="inline-flex min-h-11 items-center hover:text-calm-sage" to="/privacidad">{t('footer.privacy')}</Link>
          </nav>
        </div>
        <p className="mt-6 border-t border-calm-line pt-5 text-center text-xs text-calm-muted">© {new Date().getFullYear()} {BRAND_NAMES.church}. {t('footer.rights')}</p>
      </div>
    </footer>
  );
}