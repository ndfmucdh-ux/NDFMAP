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

export default function Home() {
  return (
    <div className="bg-ndfm-dark overflow-x-hidden">
      <Nav />
      <Hero />
      <QuickAccessSection />
      <SermonGrid />
      <IdentitySection />
      <PlanVisitSection />
      <EventsSection />
      <StepsSection />
      <MinistryGrid />
      <LivestreamSection />
      <ScriptureSection />
      <GivingSection />
      <TestimonialsSection />
      <PrayerConnect />
      <Footer />
    </div>
  );
}