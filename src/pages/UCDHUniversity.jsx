import UniversityNav from "../components/university/UniversityNav";
import UniversityHero from "../components/university/UniversityHero";
import UniversityAbout from "../components/university/UniversityAbout";
import UniversityTicker from "../components/university/UniversityTicker";
import UniversityCourses from "../components/university/UniversityCourses.jsx";
import MoodleSyncPanel from "../components/university/MoodleSyncPanel";
import UniversityBenefits from "../components/university/UniversityBenefits";
import UniversityVision from "../components/university/UniversityVision";
import UniversitySpeakers from "../components/university/UniversitySpeakers";
import UniversityEnrollment from "../components/university/UniversityEnrollment";
import UniversityVenue from "../components/university/UniversityVenue";
import UniversityFAQ from "../components/university/UniversityFAQ";
import UniversityFooter from "../components/university/UniversityFooter";

export default function UCDHUniversity() {
  return (
    <div className="bg-[#101435] min-h-screen overflow-x-hidden" style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>
      <UniversityNav />
      <div id="uni-hero"><UniversityHero /></div>
      <div id="uni-about"><UniversityAbout /></div>
      <UniversityTicker />
      <div id="uni-courses"><UniversityCourses /></div>
      <MoodleSyncPanel />
      <div id="uni-benefits"><UniversityBenefits /></div>
      <UniversityVision />
      <div id="uni-speakers"><UniversitySpeakers /></div>
      <UniversityEnrollment />
      <div id="uni-venue"><UniversityVenue /></div>
      <div id="uni-faq"><UniversityFAQ /></div>
      <UniversityFooter />
    </div>
  );
}