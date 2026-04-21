import UniversityNav from "../components/university/UniversityNav";
import UniversityHero from "../components/university/UniversityHero";
import UniversityTrustBar from "../components/university/UniversityTrustBar";
import UniversityAbout from "../components/university/UniversityAbout";
import UniversityCourses from "../components/university/UniversityCourses";
import UniversitySteps from "../components/university/UniversitySteps";
import UniversityBenefits from "../components/university/UniversityBenefits";
import UniversityVision from "../components/university/UniversityVision";
import UniversitySpeakers from "../components/university/UniversitySpeakers";
import UniversityEnrollment from "../components/university/UniversityEnrollment";
import UniversityVenue from "../components/university/UniversityVenue";
import UniversityFAQ from "../components/university/UniversityFAQ";
import UniversityFooter from "../components/university/UniversityFooter";

export default function UCDHUniversity() {
  return (
    <div className="bg-[#0D0B1A] min-h-screen overflow-x-hidden" style={{ fontFamily: "'DM Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <UniversityNav />
      <div id="uni-hero"><UniversityHero /></div>
      <UniversityTrustBar />
      <div id="uni-about"><UniversityAbout /></div>
      <div id="uni-courses"><UniversityCourses /></div>
      <div id="uni-steps"><UniversitySteps /></div>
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