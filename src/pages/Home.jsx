import Nav from "../components/Nav";
import Hero from "../components/Hero";
import SermonGrid from "../components/SermonGrid";
import IdentitySection from "../components/IdentitySection";
import PlanVisitSection from "../components/PlanVisitSection";
import EventsSection from "../components/EventsSection";
import StepsSection from "../components/StepsSection";
import MinistryGrid from "../components/MinistryGrid";
import LivestreamSection from "../components/LivestreamSection";
import ScriptureSection from "../components/ScriptureSection";
import GivingSection from "../components/GivingSection";
import TestimonialsSection from "../components/TestimonialsSection";
import PrayerConnect from "../components/PrayerConnect";
import QuickAccessSection from "../components/QuickAccessSection";
import Footer from "../components/Footer";
import DailyDevotionalWidget from "../components/DailyDevotionalWidget";
import MobileSideIcons from "../components/MobileSideIcons";
import HomeNavigationTiles from "../components/HomeNavigationTiles";
import LeaderboardSection from "../components/LeaderboardSection";
import PlanesHighlightTile from "../components/PlanesHighlightTile";
import HomeEditMode from "../components/HomeEditMode";
import { BookOpen, Edit3 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

function BibleTile() {
  const navigate = useNavigate();
  return (
    <section className="py-6 lg:py-12 px-6 lg:px-20 max-w-[1200px] mx-auto">
      <div onClick={() => navigate('/biblia')} className="relative bg-gradient-to-br from-[#1A1714] to-ndfm-dark border border-[rgba(209,171,92,0.3)] rounded-[2.5rem] p-10 lg:p-16 overflow-hidden cursor-pointer group shadow-2xl hover:shadow-[0_20px_60px_rgba(209,171,92,0.2)] transition-all duration-500">
        <div className="absolute right-0 top-0 w-1/2 h-full opacity-20 group-hover:scale-105 transition-transform duration-700 pointer-events-none">
           <img src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80" alt="Bible" className="w-full h-full object-cover mask-image-l" style={{ maskImage: 'linear-gradient(to right, transparent, black)', WebkitMaskImage: 'linear-gradient(to right, transparent, black)' }}/>
        </div>
        <div className="relative z-10 max-w-[500px]">
          <span className="inline-block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4">REVELACIÓN DIARIA</span>
          <h2 className="font-serif font-black text-white text-[36px] lg:text-[48px] leading-tight mb-4 group-hover:text-ndfm-gold transition-colors">La Biblia Interactiva</h2>
          <p className="font-serif text-white/60 text-[16px] md:text-[18px] leading-relaxed mb-8">Sumérgete en la Palabra, resalta lo que el Padre te habla y gana Puntos de Fe mientras creces espiritualmente.</p>
          <button className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full flex items-center gap-3 hover:bg-ndfm-gold-light transition-colors shadow-gold">
            <BookOpen size={18} /> Explorar la Palabra
          </button>
        </div>
      </div>
    </section>
  );
}

const SECTION_MAP = {
  bible: BibleTile,
  devotional: DailyDevotionalWidget,
  plans: PlanesHighlightTile,
  navtiles: HomeNavigationTiles,
  quickaccess: QuickAccessSection,
  sermons: SermonGrid,
  identity: IdentitySection,
  leaderboard: LeaderboardSection,
  visit: PlanVisitSection,
  events: EventsSection,
  steps: StepsSection,
  ministry: MinistryGrid,
  livestream: LivestreamSection,
  scripture: ScriptureSection,
  giving: GivingSection,
  testimonials: TestimonialsSection,
  prayer: PrayerConnect,
};

const DEFAULT_ORDER = ["bible","devotional","plans","navtiles","quickaccess","sermons","identity","leaderboard","visit","events","steps","ministry","livestream","scripture","giving","testimonials","prayer"];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [sectionOrder, setSectionOrder] = useState(DEFAULT_ORDER);

  // First-time user redirect to Virtual Tour
  useEffect(() => {
    if (user) {
      base44.auth.me().then(me => {
        // Only redirect if user hasn't completed tour AND hasn't dismissed it via localStorage
        const tourDismissed = localStorage.getItem(`tour_done_${user.email}`);
        if (!me.tour_completed && !tourDismissed) {
          navigate("/virtual-tour", { replace: true });
          return;
        }
        if (me.home_sections && Array.isArray(me.home_sections)) {
          setSectionOrder(me.home_sections);
        }
      }).catch(() => {});
    }
  }, [user]);

  const handleSaveSections = async (newOrder) => {
    setSectionOrder(newOrder);
    if (user) {
      await base44.auth.updateMe({ home_sections: newOrder });
    }
    setEditMode(false);
  };

  return (
    <div className="bg-ndfm-dark overflow-x-hidden">
      <Nav />
      <Hero />
      <style>{`
        @media (max-width: 1024px) {
          .identity-card { margin-top: 10px; }
        }
      `}</style>
      <MobileSideIcons />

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
        {sectionOrder.map(id => {
          const Component = SECTION_MAP[id];
          if (!Component) return null;
          return <Component key={id} />;
        })}
      </div>

      {editMode && <HomeEditMode sections={sectionOrder} onSave={handleSaveSections} onClose={() => setEditMode(false)} />}

      <Footer />
    </div>
  );
}