import { Suspense, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import lazyWithRetry from "@/lib/lazyWithRetry";
import Nav from "../components/Nav";
import Hero from "../components/Hero";
import HomeHeroActions from '@/components/home/HomeHeroActions';
import HomeUpcomingEvents from '@/components/home/HomeUpcomingEvents';
import HomeVerseSection from '@/components/home/HomeVerseSection';
import HomeForYouSection from '@/components/home/HomeForYouSection';
import HomeRecentRead from '@/components/home/HomeRecentRead';
import HomeStartReading from '@/components/home/HomeStartReading';
import HomeQuickAccess from '@/components/home/HomeQuickAccess';
import HomeBelovedVerses from '@/components/home/HomeBelovedVerses';
import Footer from "../components/Footer";
import HomeSectionWrapper from "../components/HomeSectionWrapper";
import HomeSectionFallback from "../components/home/HomeSectionFallback";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const LiveAlertBanner = lazyWithRetry(() => import("../components/home/LiveAlertBanner"));
const PlanVisitSection = lazyWithRetry(() => import("../components/PlanVisitSection"));
const StepsSection = lazyWithRetry(() => import("../components/StepsSection"));
const MinistryGrid = lazyWithRetry(() => import("../components/MinistryGrid"));
const ScriptureSection = lazyWithRetry(() => import("../components/ScriptureSection"));
const PrayerConnect = lazyWithRetry(() => import("../components/PrayerConnect"));
const QuienesSomosSection = lazyWithRetry(() => import("../components/QuienesSomosSection"));
const HomeNavigationTiles = lazyWithRetry(() => import("../components/HomeNavigationTiles"));
const HomeEditMode = lazyWithRetry(() => import("../components/HomeEditMode"));
const BattlePassCrown = lazyWithRetry(() => import("../components/BattlePassCrown"));
const FusionEventsBanner = lazyWithRetry(() => import("../components/fusion/FusionEventsBanner"));
const EventsTile = lazyWithRetry(() => import("../components/EventsTile"));
const SermonsTile = lazyWithRetry(() => import("@/components/home/HomeClipsSection"));
const LeaderDashboard = lazyWithRetry(() => import("../components/dashboard/LeaderDashboard"));
const SECTION_MAP = {
  battlepass: BattlePassCrown,
  fusion_events: FusionEventsBanner,
  bible_quiz: null,
  devotional: null,
  plans: null,
  navtiles: HomeNavigationTiles,
  sermons: SermonsTile,
  visit: PlanVisitSection,
  events: EventsTile,
  steps: StepsSection,
  ministry: MinistryGrid,
  scripture: ScriptureSection,
  prayer: PrayerConnect,
  quienes: QuienesSomosSection,
  ai_insights: null,
  leader_dashboard: LeaderDashboard,
  smart_search: null,
};

const DEFAULT_ORDER = ["fusion_events","navtiles"];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [sectionOrder, setSectionOrder] = useState(DEFAULT_ORDER);

  // No popstate trap — let browser/iOS handle back navigation naturally

  // First-time user redirect to Virtual Tour (user already comes from AuthContext — no extra .me() call)
  useEffect(() => {
    if (user) {
      const tourDismissed = localStorage.getItem(`tour_done_${user.email}`);
      if (!user.tour_completed && !tourDismissed) {
        navigate("/virtual-tour", { replace: true });
        return;
      }
      if (user.home_sections && Array.isArray(user.home_sections)) {
        setSectionOrder(user.home_sections);
      }
    }
  }, [user]);

  const handleSaveSections = async (newOrder) => {
    setSectionOrder(newOrder);
    if (user) {
      await base44.auth.updateMe({ home_sections: newOrder });
    }
    setEditMode(false);
  };

  const persistOrder = async (newOrder) => {
    setSectionOrder(newOrder);
    if (user) {
      await base44.auth.updateMe({ home_sections: newOrder });
    }
  };

  const handleHide = (id) => {
    persistOrder(sectionOrder.filter(s => s !== id));
  };

  const handleMoveUp = (idx) => {
    if (idx <= 0) return;
    const newOrder = [...sectionOrder];
    [newOrder[idx - 1], newOrder[idx]] = [newOrder[idx], newOrder[idx - 1]];
    persistOrder(newOrder);
  };

  const handleMoveDown = (idx) => {
    if (idx >= sectionOrder.length - 1) return;
    const newOrder = [...sectionOrder];
    [newOrder[idx], newOrder[idx + 1]] = [newOrder[idx + 1], newOrder[idx]];
    persistOrder(newOrder);
  };

  return (
    <div className="calm-home sanctuary-night bg-calm-bg text-calm-ink overflow-x-clip min-h-screen no-global-pad font-body">
      <Nav />
      <Hero />
      <HomeHeroActions />
      <HomeVerseSection />
      <HomeRecentRead />
      <HomeForYouSection />
      <HomeQuickAccess />
      <Suspense fallback={null}>
        <LiveAlertBanner />
      </Suspense>

      {/* Edit mode — triggered by double-tap on home sections area */}

      <div className="calm-home-sections" onDoubleClick={() => { if (user) setEditMode(true); }}>
        {sectionOrder.map((id, idx) => {
          const Component = SECTION_MAP[id];
          if (!Component || Component === null) return null;
          return (
            <HomeSectionWrapper
              key={id}
              id={id}
              index={idx}
              isFirst={idx === 0}
              isLast={idx === sectionOrder.length - 1}
              onEditClick={() => setEditMode(true)}
              onHide={() => handleHide(id)}
              onMoveUp={() => handleMoveUp(idx)}
              onMoveDown={() => handleMoveDown(idx)}
            >
              <Suspense fallback={<HomeSectionFallback />}>
                <Component />
              </Suspense>
            </HomeSectionWrapper>
          );
        })}
      </div>

      {!sectionOrder.includes('sermons') && <Suspense fallback={<HomeSectionFallback />}><SermonsTile /></Suspense>}
      <HomeStartReading />
      <HomeBelovedVerses />
      <HomeUpcomingEvents />
      <Footer />
      {editMode && (
        <Suspense fallback={null}>
          <HomeEditMode sections={sectionOrder} onSave={handleSaveSections} onClose={() => setEditMode(false)} />
        </Suspense>
      )}
    </div>
  );
}