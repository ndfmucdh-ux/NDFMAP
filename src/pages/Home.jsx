import Nav from "../components/Nav";
import Hero from "../components/Hero";
import PlanVisitSection from "../components/PlanVisitSection";
import StepsSection from "../components/StepsSection";
import MinistryGrid from "../components/MinistryGrid";
import LivestreamSection from "../components/LivestreamSection";
import ScriptureSection from "../components/ScriptureSection";
import GivingSection from "../components/GivingSection";
import TestimonialsSection from "../components/TestimonialsSection";
import PrayerConnect from "../components/PrayerConnect";
import QuienesSomosSection from "../components/QuienesSomosSection";
import Footer from "../components/Footer";

import HomeNavigationTiles from "../components/HomeNavigationTiles";
import PlanesHighlightTile from "../components/PlanesHighlightTile";
import HomeEditMode from "../components/HomeEditMode";
import BattlePassCrown from "../components/BattlePassCrown";
import DailyBibleQuiz from "../components/gamification/DailyBibleQuiz";
import FusionEventsBanner from "../components/fusion/FusionEventsBanner";
import EventsTile from "../components/EventsTile";
import SermonsTile from "../components/SermonsTile";
import DevotionalTile from "../components/DevotionalTile";
import HeroSlider from "../components/HeroSlider";
import HomeSectionWrapper from "../components/HomeSectionWrapper";
import AiInsightsPanel from "../components/insights/AiInsightsPanel";
import LeaderDashboard from "../components/dashboard/LeaderDashboard";
import SmartSearchBar from "../components/home/SmartSearchBar";
import CampusMapSection from "../components/home/CampusMapSection";
// BibleVisitTile and PrayerDevotionalTile are now embedded as half-pills inside HomeNavigationTiles
import { BookOpen, Edit3 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

function BibleTile() {
  const navigate = useNavigate();
  return (
    <section className="py-3 lg:py-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div
        onClick={() => { navigate('/biblia'); window.scrollTo(0,0); }}
        className="relative border border-[rgba(209,171,92,0.3)] rounded-2xl lg:rounded-[2rem] overflow-hidden shadow-xl cursor-pointer group"
      >
        {/* Full background image */}
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80" alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0806]/90 via-[#0A0806]/75 to-[#0A0806]/50" />
        </div>
        <div className="relative z-10 p-5 md:p-7">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-ndfm-gold/90 text-ndfm-dark font-sans font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full">
              REVELACIÓN DIARIA
            </span>
          </div>
          <h3 className="font-serif font-bold text-white text-[17px] md:text-[20px] leading-tight mb-1.5 group-hover:text-ndfm-gold transition-colors">La Biblia Interactiva</h3>
          <p className="font-serif text-white/65 text-[12px] leading-relaxed line-clamp-2 mb-3 max-w-[400px]">
            Sumérgete en la Palabra, resalta lo que el Padre te habla y gana Puntos de Fe.
          </p>
          <button className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
            <BookOpen size={13} /> Explorar la Palabra
          </button>
        </div>
      </div>
    </section>
  );
}

const SECTION_MAP = {
  battlepass: BattlePassCrown,
  fusion_events: FusionEventsBanner,
  bible_quiz: () => <section className="py-3 lg:py-6 px-4 lg:px-20 max-w-[1200px] mx-auto"><DailyBibleQuiz /></section>,
  slider: HeroSlider,
  bible: BibleTile,
  devotional: DevotionalTile,
  plans: PlanesHighlightTile,
  navtiles: HomeNavigationTiles,
  sermons: SermonsTile,
  visit: PlanVisitSection,
  events: EventsTile,
  steps: StepsSection,
  ministry: MinistryGrid,
  livestream: LivestreamSection,
  scripture: ScriptureSection,
  giving: GivingSection,
  testimonials: TestimonialsSection,
  prayer: PrayerConnect,
  quienes: QuienesSomosSection,
  ai_insights: AiInsightsPanel,
  leader_dashboard: LeaderDashboard,
  smart_search: SmartSearchBar,
  campus_map: CampusMapSection,
};

const DEFAULT_ORDER = ["fusion_events","navtiles","ai_insights","slider","giving","livestream","bible_quiz","testimonials","scripture","smart_search","campus_map"];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [sectionOrder, setSectionOrder] = useState(DEFAULT_ORDER);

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
    <div className="bg-ndfm-dark overflow-x-hidden">
      <Nav />
      <Hero />


      {/* Edit Button */}
      {user && (
        <div className="flex justify-center -mb-2 mt-4">
          <button onClick={() => setEditMode(true)}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-white/5 border border-white/10 hover:border-ndfm-gold/40 text-white/50 hover:text-ndfm-gold font-sans text-[11px] font-bold transition-all">
            <Edit3 size={13} /> Personalizar Inicio
          </button>
        </div>
      )}

      <div className="home-sections">
        {sectionOrder.map((id, idx) => {
          const Component = SECTION_MAP[id];
          if (!Component) return null;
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

      {editMode && <HomeEditMode sections={sectionOrder} onSave={handleSaveSections} onClose={() => setEditMode(false)} />}

      <Footer />
    </div>
  );
}