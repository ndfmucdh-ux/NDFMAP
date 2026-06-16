import { useLocation, useNavigate } from "react-router-dom";
import { Home, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageState from "@/components/shared/PageState";
import { getRouteTitle } from "@/lib/routeMetadata";

export default function PageNotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const requestedPage = getRouteTitle(location.pathname);

  return (
    <div className="min-h-screen bg-ndfm-dark px-6 py-24 text-white">
      <PageState
        state="empty"
        title="Page Not Found"
        description={`We couldn’t find “${requestedPage}”. The link may be outdated or the page may have moved.`}
        headingLevel={1}
        className="border-ndfm-gold/15 bg-ndfm-surface/60"
      >
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            onClick={() => navigate("/")}
            className="bg-ndfm-gold text-ndfm-dark hover:bg-ndfm-gold-light"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Go Home
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/comunidad")}
            className="border-white/15 bg-transparent text-white hover:bg-white/10"
          >
            <SearchX className="h-4 w-4" aria-hidden="true" />
            Explore Community
          </Button>
        </div>
      </PageState>
    </div>
  );
}