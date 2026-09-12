import { useLocation, useNavigate } from "react-router-dom";
import { Home, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageState from "@/components/shared/PageState";
import { getRouteTitle } from "@/lib/routeMetadata";
import { useLanguage } from '@/context/LanguageContext';
import { localizeLabel } from '@/i18n/translations';

export default function PageNotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const requestedPage = localizeLabel(getRouteTitle(location.pathname), lang);

  return (
    <div className="min-h-screen bg-ndfm-dark px-6 py-24 text-white">
      <PageState
        state="empty"
        title={t('notFound.title')}
        description={t('notFound.description', { page: requestedPage })}
        headingLevel={1}
        className="border-ndfm-gold/15 bg-ndfm-surface/60"
      >
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            onClick={() => navigate("/")}
            className="bg-ndfm-gold text-ndfm-dark hover:bg-ndfm-gold-light"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            {t('notFound.home')}
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/comunidad")}
            className="border-white/15 bg-transparent text-white hover:bg-white/10"
          >
            <SearchX className="h-4 w-4" aria-hidden="true" />
            {t('notFound.community')}
          </Button>
        </div>
      </PageState>
    </div>
  );
}