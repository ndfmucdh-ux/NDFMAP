import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import EditableHeader from "../components/EditableHeader";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Edit2 } from "lucide-react";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import UcdhLeaderCard from "../components/ucdh/UcdhLeaderCard";
import UcdhMissionSection from "../components/ucdh/UcdhMissionSection";
import UcdhPillarsSection from "../components/ucdh/UcdhPillarsSection";
import UcdhStatsBar from "../components/ucdh/UcdhStatsBar";
import UcdhUniversitySection from "../components/ucdh/UcdhUniversitySection";
import UcdhTrainingCenter from "../components/ucdh/UcdhTrainingCenter";
import UcdhCampusSection from "../components/ucdh/UcdhCampusSection";
import UcdhContactSection from "../components/ucdh/UcdhContactSection";
import AdminHeroEditor from "../components/admin/AdminHeroEditor";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { BRAND_ASSETS } from '@/lib/brandAssets';

const HEADER_IMAGE = BRAND_ASSETS.awakenDark;


const FOUNDERS = [
  {
    name: "Apóstol Rafael Mojica",
    title: "Fundador · Apóstol Principal",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg",
    bio: "Apóstol Rafael Mojica, junto con su esposa la Apóstol Claribel Mojica, son los fundadores y líderes apostólicos de Nación de Fe, con su campus principal en Kissimmee, Florida. Su red de ministerio abarca 138 iglesias en 15 países y 14 estados de Norteamérica. Apasionado predicador del Reino y del Diseño de Hijos del Padre.",
    link: "/apostoles",
  },
  {
    name: "Apóstol Claribel Mojica",
    title: "Cofundadora · Apóstol",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg",
    bio: "Apóstol Claribel Mojica es cofundadora y co-apóstol de Nación de Fe. Predica y ministra activamente en servicios, conferencias y eventos especiales, llevando la visión de establecer el Diseño del Padre, la Paternidad, el Reino y el Gobierno.",
    link: "/ap-claribel-mojica",
    imagePositionY: 10,
  },
];

const MICHIGAN_LEADERS = [
  {
    name: "Apóstol Danny Soria",
    title: "Fundador de Awaken · Pastor Principal NDFM",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/45f140b21_IMG_4099.jpg",
    bio: "Apóstol Danny Soria, junto con su esposa la Apóstol Damaris Soria, son los fundadores de Awaken Apostolic Network y de la Awaken University – Campus Michigan. Imparte mentoría en Liderazgo, enfocado en vivir como hijos del Padre y equipar a la iglesia para caminar en identidad, autoridad y propósito.",
    link: "/ap-danny-soria",
  },
  {
    name: "Apóstol Damaris Soria",
    title: "Cofundadora de Awaken · Co-Pastora NDFM",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f0c03e8d5_ApDamarisProfilephoto16.jpg",
    bio: "Apóstol Damaris Soria es cofundadora de la Awaken Apostolic Network y de la Awaken University – Campus Michigan. Reconocida como 'madre de la casa' por su amor, enseñanza y ejemplo vivo en la formación espiritual de familias y líderes.",
    link: "/ap-damaris-soria",
    imagePositionY: 10,
  },
];

export default function RedUCDH() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = ["admin", "super_admin", "master_admin"].includes(user?.role);
  const [heroData, setHeroData] = useState(null);
  const [editingHero, setEditingHero] = useState(false);

  const PAGE_ID = "red-ucdh";

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: PAGE_ID }, "-created_date", 1).then(res => {
      if (res.length > 0) setHeroData(res[0]);
    }).catch(() => {});
  }, []);

  const heroImage = heroData?.image_url || HEADER_IMAGE;
  const heroTag = "AWAKEN APOSTOLIC NETWORK";
  const heroTitle = heroData?.title || "Despierta. Equipa. Envía.";
  const heroSubtitle = heroData?.subtitle || "Una red apostólica dedicada a formar hijos, equipar líderes y extender el Reino desde Michigan hacia las naciones.";

  return (
    <div className="calm-space embedded-space min-h-screen">
      <Nav />

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover"
            style={{ objectPosition: `${heroData?.image_position_x ?? 50}% ${heroData?.image_position_y ?? 35}%`, transform: (heroData?.image_scale ?? 100) !== 100 ? `scale(${heroData.image_scale / 100})` : undefined, transformOrigin: `${heroData?.image_position_x ?? 50}% ${heroData?.image_position_y ?? 35}%`, backgroundColor: '#171411' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0806]/80 via-[#0A0806]/50 to-ndfm-dark" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(209,171,92,0.06),transparent_70%)]" />
          <img src={BRAND_ASSETS.awaken} alt="" className="absolute left-5 bottom-5 w-40 opacity-80 object-contain" />
        </div>

        {isAdmin && (
          <button onClick={() => setEditingHero(true)} className="absolute top-20 sm:top-24 right-4 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white font-sans text-[12px] font-bold flex items-center gap-2 transition-colors">
            <Edit2 size={14} /> Editar
          </button>
        )}

        <div className="relative z-10 pt-20 sm:pt-24 lg:pt-36 pb-14 sm:pb-16 lg:pb-20 px-4 sm:px-6 text-center flex flex-col justify-end" style={{ minHeight: 'min(75dvh, 42rem)' }}>
          <div className="max-w-[800px] mx-auto mb-6">
            <BackButton fallback="/home" />
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/15 border border-ndfm-gold/40 text-ndfm-gold font-sans text-[10px] font-black tracking-[4px] uppercase px-6 py-2 rounded-full mb-5 backdrop-blur shadow-lg">
              {heroTag}
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(30px,7vw,68px)", lineHeight: 1 }}>
              {heroTitle.includes("de Hijos") ? <>Una Casa <span className="text-ndfm-gold">de Hijos</span></> : heroTitle}
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-ndfm-gold to-transparent mx-auto rounded-full mb-6" />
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
          defaults={{ image_url: HEADER_IMAGE, tag: "AWAKEN APOSTOLIC NETWORK", title: "Despierta. Equipa. Envía.", subtitle: "Una red apostólica dedicada a formar hijos, equipar líderes y extender el Reino desde Michigan hacia las naciones." }}
          onSave={(updated) => { setHeroData(updated); setEditingHero(false); }}
          onClose={() => setEditingHero(false)}
        />
      )}

      <div className="max-w-[1100px] mx-auto px-4 md:px-6 pt-8">
        <MinistryDailyQuest
          ministryId="red-ucdh"
          questTitle="Conoce Awaken Apostolic Network"
          questDescription="Explora la visión y los pilares de nuestra red apostólica"
          xpReward={15}
        />
      </div>

      {/* ═══ STATS ═══ */}
      {/* Stats removed — those belong to Nación de Fe Main Campus, not UCDH */}

      {/* ═══ MISSION / VISION ═══ */}
      <UcdhMissionSection />

      {/* ═══ PILLARS ═══ */}
      <UcdhPillarsSection />

      {/* ═══ FOUNDERS ═══ */}
      <section className="py-20 px-4 md:px-6 bg-ndfm-deeper">
        <div className="max-w-[1100px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">PATERNIDAD Y COBERTURA APOSTÓLICA</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Apóstoles y Padres Espirituales</h2>
            <p className="font-sans text-white/40 text-[13px] mt-3 max-w-[600px] mx-auto">Fundadores de Nación de Fe Internacional y cobertura espiritual de Awaken Apostolic Network</p>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FOUNDERS.map((f, i) => (
              <UcdhLeaderCard key={f.name} {...f} color={i === 0 ? "purple" : "rose"} delay={i * 0.15} onNavigate={() => { navigate(f.link); window.scrollTo(0, 0); }} isAdmin={isAdmin} cardId={`ucdh-leader-${f.name.replace(/\s+/g, '-').toLowerCase()}`} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ MICHIGAN CAMPUS LEADERS ═══ */}
      <section className="py-20 px-4 md:px-6">
        <div className="max-w-[1100px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <span className="inline-block font-sans text-[10px] font-semibold tracking-[0.2em] text-calm-sage uppercase mb-3">NACIÓN DE FE MICHIGAN CAMPUS · AWAKEN</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Apóstoles Fundadores</h2>
            <p className="font-sans text-white/40 text-[13px] mt-3 max-w-[600px] mx-auto">Padres Espirituales de Nación de Fe Michigan Campus · Fundadores de Awaken Apostolic Network y UCDH University</p>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {MICHIGAN_LEADERS.map((f, i) => (
              <UcdhLeaderCard key={f.name} {...f} color={i === 0 ? "sky" : "teal"} delay={i * 0.15} onNavigate={() => { navigate(f.link); window.scrollTo(0, 0); }} isAdmin={isAdmin} cardId={`ucdh-mi-leader-${f.name.replace(/\s+/g, '-').toLowerCase()}`} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ UNIVERSITY ═══ */}
      <UcdhUniversitySection />

      {/* ═══ TRAINING CENTER ═══ */}
      <UcdhTrainingCenter />

      {/* ═══ CAMPUSES ═══ */}
      <UcdhCampusSection />

      {/* ═══ CONTACT / CTA ═══ */}
      <UcdhContactSection />

      <Footer />
    </div>
  );
}