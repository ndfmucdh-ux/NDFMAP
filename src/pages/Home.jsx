import Nav from "../components/Nav";
import Hero from "../components/Hero";
import LiveAlertBanner from "../components/home/LiveAlertBanner";
import PlanVisitSection from "../components/PlanVisitSection";
import StepsSection from "../components/StepsSection";
import MinistryGrid from "../components/MinistryGrid";
import ScriptureSection from "../components/ScriptureSection";
import PrayerConnect from "../components/PrayerConnect";
import QuienesSomosSection from "../components/QuienesSomosSection";


import HomeNavigationTiles from "../components/HomeNavigationTiles";
import PlanesHighlightTile from "../components/PlanesHighlightTile";
import HomeEditMode from "../components/HomeEditMode";
import BattlePassCrown from "../components/BattlePassCrown";
// DailyBibleQuiz moved to BibliaPage
import FusionEventsBanner from "../components/fusion/FusionEventsBanner";
import EventsTile from "../components/EventsTile";
import SermonsTile from "../components/SermonsTile";
import DevotionalTile from "../components/DevotionalTile";
// HeroSlider removed
import HomeSectionWrapper from "../components/HomeSectionWrapper";
// AiInsightsPanel moved to PerfilPage
import LeaderDashboard from "../components/dashboard/LeaderDashboard";
// SmartSearchBar moved to ClasesDiscipulado
// CampusMapPill moved into HomeNavigationTiles as "Encuéntranos en Michigan" tile
// Edit3 removed — edit mode triggered by double-tap
import { useNavigate } from "react-router-dom";

import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const SECTION_MAP = {
  battlepass: BattlePassCrown,
  fusion_events: FusionEventsBanner,
  bible_quiz: null,
  devotional: DevotionalTile,
  plans: PlanesHighlightTile,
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

  // Prevent swipe-back from Home — Home is root, no back navigation
  useEffect(() => {
    if (window.location.pathname === '/') {
      window.history.replaceState(null, '', '/');
      const onPop = (e) => {
        if (window.location.pathname === '/') {
          window.history.pushState(null, '', '/');
        }
      };
      window.addEventListener('popstate', onPop);
      return () => window.removeEventListener('popstate', onPop);
    }
  }, []);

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
    <div className="bg-ndfm-dark overflow-x-hidden min-h-screen no-global-pad">
      <Nav />
      <Hero />
      <LiveAlertBanner />

      {/* Edit mode — triggered by double-tap on home sections area */}

      <div className="home-sections" onDoubleClick={() => { if (user) setEditMode(true); }}>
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
              <Component />
            </HomeSectionWrapper>
          );
        })}
      </div>

      {/* Minimal spacer — just clears tab bar */}
      <div className="lg:hidden h-[6px]" />
      {editMode && <HomeEditMode sections={sectionOrder} onSave={handleSaveSections} onClose={() => setEditMode(false)} />}
    </div>
  );
}