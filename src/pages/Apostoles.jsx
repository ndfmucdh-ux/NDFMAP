import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import ApostlesSermonSection from "../components/apostles/ApostlesSermonSection";
import AdminHeroEditor from "../components/admin/AdminHeroEditor";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { Edit2, Crown, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import AnimatedIcon from "../components/AnimatedIcon";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import BookShowcase from "../components/books/BookShowcase";

const RAFAEL_BIO = "Apóstol Rafael Mojica, junto con su esposa la Apóstol Claribel Mojica, son los fundadores y líderes apostólicos de Nación de Fe, con su campus principal en Kissimmee, Florida. Su red de ministerio abarca 138 iglesias en 15 países y 14 estados de Norteamérica. Es fundador de la Escuela Online de la Paternidad, la Red Apostólica Internacional \"El Diseño de Hijos del Padre\" y anfitrión de la Conferencia Internacional \"Rompiendo Los Esquemas\". Apasionado predicador del Reino del Padre y de la paternidad espiritual, las enseñanzas del Apóstol Rafael se transmiten semanalmente en español e inglés por televisión, radio y redes sociales, llegando a miles de personas. Es padre de tres hijos y abuelo de cuatro nietos. Él y su familia residen en Kissimmee, Florida.";

const PROFILE_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg";

export default function Apostoles() {
  const { user } = useAuth();
  const isAdmin = ["admin", "super_admin", "master_admin"].includes(user?.role) || ["pastords@me.com", "endofchaos77@gmail.com"].includes(user?.email);
  const [heroData, setHeroData] = useState(null);
  const [editingHero, setEditingHero] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);
  const PAGE_ID = "apostoles-mojica";

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: PAGE_ID }, "-created_date", 1).then(res => {
      if (res.length > 0) setHeroData(res[0]);
    }).catch(() => {});
  }, []);

  const heroImage = heroData?.image_url || PROFILE_IMAGE;
  const heroTag = heroData?.tag || "LIDERAZGO APOSTÓLICO";
  const heroTitle = heroData?.title || "Apóstol Rafael Mojica";
  const heroSubtitle = heroData?.subtitle || 'Fundadores de Nación de Fe Internacional — Red Apostólica "El Diseño de Hijos del Padre"';
  const heroPosX = heroData?.image_position_x ?? 50;
  const heroPosY = heroData?.image_position_y ?? 20;
  const heroScale = heroData?.image_scale ?? 100;

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* ═══════ HERO + INTEGRATED BIO ═══════ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover"
            style={{ objectPosition: `${heroPosX}% ${heroPosY}%`, transform: heroScale !== 100 ? `scale(${heroScale / 100})` : undefined, transformOrigin: `${heroPosX}% ${heroPosY}%` }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0806]/20 via-transparent to-ndfm-dark" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0806]/50 to-transparent" />
        </div>

        {isAdmin && (
          <button onClick={() => setEditingHero(true)} className="absolute top-20 sm:top-24 right-4 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white font-sans text-[12px] font-bold flex items-center gap-2 transition-colors">
            <Edit2 size={14} /> Editar
          </button>
        )}

        <div className="relative z-10 pt-20 sm:pt-24 lg:pt-36 pb-0 px-4 sm:px-6 text-center flex flex-col justify-end" style={{ minHeight: '60dvh' }}>
          <div className="max-w-[800px] mx-auto mb-6">
            <BackButton fallback="/predicadores" />
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-black tracking-[4px] uppercase px-6 py-2 rounded-full mb-5 backdrop-blur">
              {heroTag}
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(28px,6vw,56px)", lineHeight: 1.05 }}>
              {heroTitle}
            </h1>
            <div className="w-16 h-1 bg-ndfm-gold mx-auto rounded-full mb-5" />
            <p className="font-serif text-white/60 text-[14px] md:text-[17px] leading-relaxed max-w-[600px] mx-auto mb-8">
              {heroSubtitle}
            </p>
          </motion.div>
        </div>

        {/* Integrated bio card */}
        <div className="relative z-10 px-4 sm:px-6 pb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="max-w-[800px] mx-auto"
          >
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <AnimatedIcon icon={Crown} size={14} containerSize="w-7 h-7" gradient="gold" animate={true} rounded="rounded-lg" />
                <span className="font-sans text-[9px] font-black tracking-[3px] text-ndfm-gold uppercase">Apóstol · Fundador</span>
              </div>
              <p className={`font-sans text-white/70 text-[13px] leading-[1.8] ${!bioExpanded ? "line-clamp-3" : ""}`}>
                {RAFAEL_BIO}
              </p>
              <button onClick={() => setBioExpanded(!bioExpanded)} className="flex items-center gap-1 font-sans text-ndfm-gold text-[12px] font-bold mt-2">
                {bioExpanded ? "Ver menos" : "Leer biografía completa"}
                <ChevronDown size={14} className={`transition-transform ${bioExpanded ? "rotate-180" : ""}`} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {editingHero && (
        <AdminHeroEditor
          pageId={PAGE_ID}
          current={heroData}
          defaults={{ image_url: PROFILE_IMAGE, tag: "LIDERAZGO APOSTÓLICO", title: "Apóstol Rafael Mojica", subtitle: 'Fundadores de Nación de Fe Internacional — Red Apostólica "El Diseño de Hijos del Padre"' }}
          onSave={(updated) => { setHeroData(updated); setEditingHero(false); }}
          onClose={() => setEditingHero(false)}
        />
      )}

      <div className="max-w-[900px] mx-auto px-4 lg:px-6 pt-4">
        <MinistryDailyQuest
          ministryId="apostoles"
          questTitle="Palabra Apostólica"
          questDescription="Escucha un mensaje de la cobertura apostólica de NDFM"
          xpReward={20}
        />
      </div>

      {/* ═══════ BOOKS ═══════ */}
      <BookShowcase accent="gold" />

      {/* ═══════ SERMONS ═══════ */}
      <ApostlesSermonSection />

      <Footer />
    </div>
  );
}