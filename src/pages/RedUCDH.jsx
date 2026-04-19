import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import UcdhLeaderCard from "../components/ucdh/UcdhLeaderCard";
import UcdhMissionSection from "../components/ucdh/UcdhMissionSection";
import UcdhPillarsSection from "../components/ucdh/UcdhPillarsSection";
import UcdhStatsBar from "../components/ucdh/UcdhStatsBar";
import UcdhUniversitySection from "../components/ucdh/UcdhUniversitySection";
import UcdhCampusSection from "../components/ucdh/UcdhCampusSection";
import UcdhContactSection from "../components/ucdh/UcdhContactSection";

const HEADER_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d58ec4a3c_Remove_all_words_202604181901.jpg";
const UCDH_LOGO = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d778e39ff_Remove_background_make_202604182023.png";

const FOUNDERS = [
  {
    name: "Apóstol Rafael Mojica",
    title: "Fundador · Apóstol Principal",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg",
    bio: "Apóstol Rafael Mojica, junto con su esposa la Apóstol Claribel Mojica, son los fundadores y líderes apostólicos de Nación de Fe, con su campus principal en Kissimmee, Florida. Su red de ministerio abarca 138 iglesias en 15 países y 14 estados de Norteamérica. Apasionado predicador del Reino y de la paternidad espiritual.",
    link: "/apostoles",
  },
  {
    name: "Apóstol Claribel Mojica",
    title: "Cofundadora · Apóstol",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg",
    bio: "Apóstol Claribel Mojica es cofundadora y co-apóstol de Nación de Fe. Predica y ministra activamente en servicios, conferencias y eventos especiales, llevando la visión de establecer el Diseño del Padre, la Paternidad, el Reino y el Gobierno.",
    link: "/apostoles",
  },
];

const MICHIGAN_LEADERS = [
  {
    name: "Apóstol Danny Soria",
    title: "Fundador UCDH · Pastor Principal NDFM",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/45f140b21_IMG_4099.jpg",
    bio: "Apóstol Danny Soria, junto con su esposa la Apóstol Damaris Soria, son los fundadores de la Red Apostólica UCDH y de la UCDH University – Campus Michigan. Imparte mentoría en Liderazgo, enfocado en vivir como hijos del Padre y equipar a la iglesia para caminar en identidad, autoridad y propósito.",
    link: "/ap-danny-soria",
  },
  {
    name: "Apóstol Damaris Soria",
    title: "Cofundadora UCDH · Co-Pastora NDFM",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f0c03e8d5_ApDamarisProfilephoto16.jpg",
    bio: "Apóstol Damaris Soria es cofundadora de la Red Apostólica UCDH y de la UCDH University – Campus Michigan. Reconocida como 'madre de la casa' por su amor, enseñanza y ejemplo vivo en la formación espiritual de familias y líderes.",
    link: "/ap-damaris-soria",
  },
];

export default function RedUCDH() {
  const navigate = useNavigate();

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={HEADER_IMAGE} alt="" className="w-full h-full object-cover object-[center_20%] sm:object-[center_40%]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0806]/80 via-[#0A0806]/50 to-ndfm-dark" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(209,171,92,0.06),transparent_70%)]" />
        </div>

        <div className="relative z-10 pt-20 sm:pt-24 lg:pt-36 pb-14 sm:pb-16 lg:pb-20 px-4 sm:px-6 text-center min-h-[75vh] sm:min-h-0 flex flex-col justify-end sm:block">
          <div className="max-w-[800px] mx-auto hidden lg:block mb-6">
            <BackButton />
          </div>

          {/* Logo positioned bottom-right of hero */}

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-black tracking-[4px] uppercase px-6 py-2 rounded-full mb-5 backdrop-blur shadow-lg">
              RED APOSTÓLICA INTERNACIONAL
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(30px,7vw,68px)", lineHeight: 1 }}>
              Una Casa <span className="text-ndfm-gold">de Hijos</span>
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-ndfm-gold to-transparent mx-auto rounded-full mb-6" />
            <p className="font-serif text-white/55 text-[15px] md:text-[19px] leading-relaxed max-w-[700px] mx-auto">
              UCDH — Formando líderes con pasión por el Espíritu Santo, el Diseño de Paternidad
              y una vida de experiencias sobrenaturales.
            </p>
          </motion.div>

          {/* UCDH Logo — bottom-right badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
            className="absolute bottom-3 right-3 md:bottom-5 md:right-5 w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full overflow-hidden bg-ndfm-dark/80 border border-ndfm-gold/30 shadow-[0_2px_16px_rgba(209,171,92,0.25)] pointer-events-none select-none flex items-center justify-center"
          >
            <img src={UCDH_LOGO} alt="UCDH" className="w-[85%] h-[85%] object-contain" draggable={false} />
          </motion.div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <UcdhStatsBar />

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
            <p className="font-sans text-white/40 text-[13px] mt-3 max-w-[600px] mx-auto">Fundadores de Nación de Fe Internacional y la Red Apostólica "El Diseño Padre Hijos"</p>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FOUNDERS.map((f, i) => (
              <UcdhLeaderCard key={f.name} {...f} delay={i * 0.15} onNavigate={() => { navigate(f.link); window.scrollTo(0, 0); }} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ MICHIGAN CAMPUS LEADERS ═══ */}
      <section className="py-20 px-4 md:px-6">
        <div className="max-w-[1100px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">NDFM — CAMPUS MICHIGAN</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Apóstoles Fundadores</h2>
            <p className="font-sans text-white/40 text-[13px] mt-3 max-w-[600px] mx-auto">Padres Espirituales de Nación de Fe Michigan Campus · Fundadores de la Red UCDH y UCDH University</p>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {MICHIGAN_LEADERS.map((f, i) => (
              <UcdhLeaderCard key={f.name} {...f} delay={i * 0.15} onNavigate={() => { navigate(f.link); window.scrollTo(0, 0); }} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ UNIVERSITY ═══ */}
      <UcdhUniversitySection />

      {/* ═══ CAMPUSES ═══ */}
      <UcdhCampusSection />

      {/* ═══ CONTACT / CTA ═══ */}
      <UcdhContactSection />

      <Footer />
    </div>
  );
}