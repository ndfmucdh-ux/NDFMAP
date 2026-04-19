import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import ApostleProfileCard from "../components/apostles/ApostleProfileCard";
import ApostlesSermonSection from "../components/apostles/ApostlesSermonSection";
import AdminHeroEditor from "../components/admin/AdminHeroEditor";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { Edit2 } from "lucide-react";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const RAFAEL = {
  name: "Apóstol Rafael Mojica",
  role: "Apóstol · Fundador",
  image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg",
  bio: "Apóstol Rafael Mojica, junto con su esposa la Apóstol Claribel Mojica, son los fundadores y líderes apostólicos de Nación de Fe, con su campus principal en Kissimmee, Florida. Su red de ministerio abarca 138 iglesias en 15 países y 14 estados de Norteamérica. Es fundador de la Escuela Online de la Paternidad, la Red Apostólica Internacional \"El Diseño Padre Hijos\" y anfitrión de la Conferencia Internacional \"Rompiendo Los Esquemas\". Apasionado predicador del Reino de Dios y de la paternidad espiritual, las enseñanzas del Apóstol Rafael se transmiten semanalmente en español e inglés por televisión, radio y redes sociales, llegando a miles de personas. Es padre de tres hijos y abuelo de cuatro nietos. Él y su familia residen en Kissimmee, Florida.",
};

const CLARIBEL = {
  name: "Apóstol Claribel Mojica",
  role: "Apóstol · Cofundadora",
  image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg",
  bio: "Apóstol Claribel Mojica es cofundadora y co-apóstol de Nación de Fe junto a su esposo, el Apóstol Rafael Mojica. Juntos dirigen el campus principal del ministerio en Kissimmee, Florida, y su red internacional de 138 iglesias. La Apóstol Claribel predica y ministra activamente al lado de su esposo en servicios, conferencias y eventos especiales, llevando la misma visión de establecer el Diseño de Dios, la Paternidad, el Reino y el Gobierno. Es una líder dedicada que apoya el crecimiento espiritual de las familias y la expansión del ministerio a través de la enseñanza, la adoración y el alcance.",
};

const HEADER_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/ff6a4147e_Remove_words_and_202604181936.jpg";


export default function Apostoles() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [heroData, setHeroData] = useState(null);
  const [editingHero, setEditingHero] = useState(false);
  const PAGE_ID = "apostoles-mojica";

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: PAGE_ID }).then(res => {
      if (res.length > 0) setHeroData(res[0]);
    }).catch(() => {});
  }, []);

  const heroImage = heroData?.image_url || HEADER_IMAGE;
  const heroTag = heroData?.tag || "LIDERAZGO APOSTÓLICO";
  const heroTitle = heroData?.title || "Apóstoles Rafael & Claribel Mojica";
  const heroSubtitle = heroData?.subtitle || 'Fundadores de Nación de Fe Internacional — Red Apostólica "El Diseño Padre Hijos" (The Fathers Children Design Apostolic Network)';

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* ═══════ HERO ═══════ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover object-top sm:object-[center_25%]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0806]/70 via-[#0A0806]/50 to-ndfm-dark" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0806]/60 to-transparent" />
        </div>

        {isAdmin && (
          <button onClick={() => setEditingHero(true)} className="absolute top-20 sm:top-24 right-4 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white font-sans text-[12px] font-bold flex items-center gap-2 transition-colors">
            <Edit2 size={14} /> Editar
          </button>
        )}

        <div className="relative z-10 pt-20 sm:pt-24 lg:pt-36 pb-14 sm:pb-16 lg:pb-20 px-4 sm:px-6 text-center flex flex-col justify-end" style={{ minHeight: 'min(55vh, 520px)' }}>
          <div className="max-w-[800px] mx-auto hidden lg:block mb-6">
            <BackButton fallback="/predicadores" />
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-black tracking-[4px] uppercase px-6 py-2 rounded-full mb-5 backdrop-blur">
              {heroTag}
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(28px,6vw,60px)", lineHeight: 1.05 }}>
              {heroTitle.includes("&") ? <>{heroTitle.split("&")[0]}<span className="text-ndfm-gold">&</span>{heroTitle.split("&")[1]}</> : heroTitle}
            </h1>
            <div className="w-16 h-1 bg-ndfm-gold mx-auto rounded-full mb-5" />
            <p className="font-serif text-white/60 text-[15px] md:text-[18px] leading-relaxed max-w-[650px] mx-auto">
              {heroSubtitle}
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.5 }} className="flex flex-wrap justify-center gap-6 md:gap-10 mt-8">
            {[{ value: "138", label: "Iglesias" }, { value: "15", label: "Países" }, { value: "14", label: "Estados" }].map(stat => (
              <div key={stat.label} className="text-center">
                <p className="font-serif font-black text-ndfm-gold text-[28px] md:text-[36px] leading-none">{stat.value}</p>
                <p className="font-sans text-white/40 text-[10px] font-bold tracking-[2px] uppercase mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {editingHero && (
        <AdminHeroEditor
          pageId={PAGE_ID}
          current={heroData}
          defaults={{ image_url: HEADER_IMAGE, tag: "LIDERAZGO APOSTÓLICO", title: "Apóstoles Rafael & Claribel Mojica", subtitle: 'Fundadores de Nación de Fe Internacional — Red Apostólica "El Diseño Padre Hijos"' }}
          onSave={(updated) => { setHeroData(updated); setEditingHero(false); }}
          onClose={() => setEditingHero(false)}
        />
      )}

      {/* ═══════ PROFILE CARDS ═══════ */}
      <section className="py-16 px-4 md:px-6 bg-ndfm-deeper">
        <div className="max-w-[1000px] mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">CONOZCA A SUS LÍDERES</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[36px]">Cobertura Apostólica</h2>
            <div className="w-10 h-1 bg-ndfm-gold mx-auto mt-3 rounded-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ApostleProfileCard {...RAFAEL} delay={0.1} />
            <ApostleProfileCard {...CLARIBEL} delay={0.25} />
          </div>
        </div>
      </section>

      {/* ═══════ SERMONS ═══════ */}
      <ApostlesSermonSection />

      <Footer />
    </div>
  );
}