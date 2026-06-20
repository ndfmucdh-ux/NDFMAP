import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Edit2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import AdminHeroEditor from "../components/admin/AdminHeroEditor";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import UcdhLeaderCard from "../components/ucdh/UcdhLeaderCard";
import FcdMissionSection from "../components/fcd/FcdMissionSection";
import FcdStatsBar from "../components/fcd/FcdStatsBar";
import FcdCampusSection from "../components/fcd/FcdCampusSection";
import FcdContactSection from "../components/fcd/FcdContactSection";
import BookShowcase from "../components/books/BookShowcase";

const HEADER_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png";

const FCD_FOUNDERS = [
  {
    name: "Apóstol Rafael Mojica",
    title: "Fundador · Apóstol Principal",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg",
    bio: "Apóstol Rafael Mojica, junto con su esposa la Apóstol Claribel Mojica, son los fundadores y líderes apostólicos de Nación de Fe. Su red de ministerio abarca 138 iglesias en 15 países y 14 estados de Norteamérica. Apasionado predicador del Reino y del Diseño de Hijos del Padre.",
    link: "/apostoles",
  },
  {
    name: "Apóstol Claribel Mojica",
    title: "Cofundadora · Apóstol",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg",
    bio: "Apóstol Claribel Mojica es cofundadora y co-apóstol de Nación de Fe. Predica y ministra activamente, llevando la visión de establecer el Diseño del Padre, la Paternidad, el Reino y el Gobierno.",
    link: "/ap-claribel-mojica",
    imagePositionY: 10,
  },
];

export default function RedFCD() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = ["admin", "super_admin", "master_admin"].includes(user?.role);
  const [heroData, setHeroData] = useState(null);
  const [editingHero, setEditingHero] = useState(false);
  const PAGE_ID = "red-fcd";

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: PAGE_ID }, "-created_date", 1).then(res => {
      if (res.length > 0) setHeroData(res[0]);
    }).catch(() => {});
  }, []);

  const heroImage = heroData?.image_url || HEADER_IMAGE;
  const heroTag = heroData?.tag || 'RED APOSTÓLICA FCD';
  const heroTitle = heroData?.title || "El Diseño de Hijos del Padre";
  const heroSubtitle = heroData?.subtitle || "Red Apostólica Internacional — 138 iglesias en 15 países unidas bajo la visión de restaurar la paternidad, el gobierno del Reino y el diseño original del Padre.";

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover"
            style={{ objectPosition: `${heroData?.image_position_x ?? 50}% ${heroData?.image_position_y ?? 25}%`, transform: (heroData?.image_scale ?? 100) !== 100 ? `scale(${heroData.image_scale / 100})` : undefined, transformOrigin: `${heroData?.image_position_x ?? 50}% ${heroData?.image_position_y ?? 25}%`, backgroundColor: '#171411' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0806]/70 via-[#0A0806]/40 to-ndfm-dark" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.08),transparent_70%)]" />
        </div>

        {isAdmin && (
          <button onClick={() => setEditingHero(true)} className="absolute top-20 sm:top-24 right-4 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white font-sans text-[12px] font-bold flex items-center gap-2 transition-colors">
            <Edit2 size={14} /> Editar
          </button>
        )}

        <div className="relative z-10 pt-20 sm:pt-24 lg:pt-36 pb-14 sm:pb-16 lg:pb-20 px-4 sm:px-6 text-center flex flex-col justify-end" style={{ minHeight: '75dvh' }}>
          <div className="max-w-[800px] mx-auto hidden lg:block mb-6">
            <BackButton />
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-purple-500/15 border border-purple-500/25 text-purple-300 font-sans text-[10px] font-black tracking-[4px] uppercase px-6 py-2 rounded-full mb-5 backdrop-blur shadow-lg">
              {heroTag}
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(30px,7vw,68px)", lineHeight: 1 }}>
              {heroTitle.includes("Hijos") ? <>El Diseño de <span className="text-purple-300">Hijos del Padre</span></> : heroTitle}
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent mx-auto rounded-full mb-6" />
            <p className="font-serif text-white/55 text-[15px] md:text-[19px] leading-relaxed max-w-[700px] mx-auto">
              {heroSubtitle}
            </p>
          </motion.div>
        </div>
      </section>

      {editingHero && (
        <AdminHeroEditor
          pageId={PAGE_ID}
          current={heroData}
          defaults={{ image_url: HEADER_IMAGE, tag: 'RED APOSTÓLICA FCD', title: "El Diseño de Hijos del Padre", subtitle: heroSubtitle }}
          onSave={(updated) => { setHeroData(updated); setEditingHero(false); }}
          onClose={() => setEditingHero(false)}
        />
      )}

      <div className="max-w-[1100px] mx-auto px-4 md:px-6 pt-8">
        <MinistryDailyQuest ministryId="red-fcd" questTitle="Conoce la Red FCD" questDescription="Explora la visión y cobertura de la Red Apostólica FCD" xpReward={15} />
      </div>

      {/* ═══ STATS ═══ */}
      <FcdStatsBar />

      {/* ═══ MISSION / VISION ═══ */}
      <FcdMissionSection />

      {/* ═══ FOUNDERS ═══ */}
      <section className="py-20 px-4 md:px-6 bg-ndfm-deeper">
        <div className="max-w-[1100px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-purple-400 uppercase mb-3">PATERNIDAD Y COBERTURA APOSTÓLICA</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Apóstoles Fundadores</h2>
            <p className="font-sans text-white/40 text-[13px] mt-3 max-w-[600px] mx-auto">Fundadores de Nación de Fe Internacional y la Red Apostólica "El Diseño de Hijos del Padre"</p>
            <div className="w-12 h-1 bg-purple-400 mx-auto mt-4 rounded-full" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FCD_FOUNDERS.map((f, i) => (
              <UcdhLeaderCard key={f.name} {...f} color={i === 0 ? "purple" : "rose"} delay={i * 0.15} onNavigate={() => { navigate(f.link); window.scrollTo(0, 0); }} isAdmin={isAdmin} cardId={`fcd-leader-${f.name.replace(/\s+/g, '-').toLowerCase()}`} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ BOOKS ═══ */}
      <div className="bg-ndfm-dark">
        <BookShowcase accent="purple" />
      </div>

      {/* ═══ CAMPUSES ═══ */}
      <FcdCampusSection />

      {/* ═══ CONTACT / CTA ═══ */}
      <FcdContactSection />

      <Footer />
    </div>
  );
}