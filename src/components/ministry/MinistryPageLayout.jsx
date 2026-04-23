import Nav from "../Nav";
import Footer from "../Footer";
import BackButton from "../BackButton";
import MobileHeader from "../MobileHeader";
import EditableHeader from "../EditableHeader";
import MinistryProgressPanel from "../MinistryProgressPanel";
import MinistryDailyQuest from "./MinistryDailyQuest";
import MinistryQuickActions from "./MinistryQuickActions";
import MinistryBadges from "./MinistryBadges";
import MinistryPrayerWall from "./MinistryPrayerWall";
import MinistryMediaLibrary from "./MinistryMediaLibrary";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useTenant } from "@/context/TenantContext";

/**
 * Reusable ministry page with unique theming per group.
 * Props:
 *   config: { id, mobileTitle, pageId, tag, title, subtitle, heroImage, icon,
 *             accentFrom, accentTo, accentText, accentBg, accentBorder, accentGlow,
 *             pillars[], form: { fields[], title, subtitle, buttonLabel, successTitle, successMessage, emailSubject, emailBody(name) },
 *             quest: { id, title, description, xp }, badgeType, quickActionsTitle, quickActions?,
 *             progressTitle, progressCategory, sections?[] }
 */
export default function MinistryPageLayout({ config }) {
  const c = config;
  const { currentCampus } = useTenant();
  const [form, setForm] = useState(() => {
    const init = {};
    c.form.fields.forEach(f => { init[f.key] = ""; });
    return init;
  });
  const [sent, setSent] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    const nameField = c.form.fields[0]?.key;
    const emailField = c.form.fields.find(f => f.type === "email")?.key;
    if (!form[nameField] || (emailField && !form[emailField])) return;
    setSent(true);
    if (emailField && form[emailField]) {
      base44.integrations.Core.SendEmail({
        to: form[emailField],
        subject: c.form.emailSubject,
        body: c.form.emailBody(form[nameField])
      }).catch(console.error);
    }
  };

  const Icon = c.icon;

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title={c.mobileTitle} />

      {/* ═══ IMMERSIVE HERO with accent color ═══ */}
      <div className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={c.heroImage} alt="" className="w-full h-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/70 via-ndfm-dark/80 to-ndfm-dark" />
          <div className={`absolute inset-0 bg-gradient-to-br ${c.accentFrom} ${c.accentTo} opacity-10`} />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId={c.pageId} icon={Icon} defaultTag={c.tag} defaultTitle={c.title} defaultSubtitle={c.subtitle} defaultImage={c.heroImage} />
      </div>

      {/* ═══ ACCENT DIVIDER ═══ */}
      <div className={`h-1 bg-gradient-to-r ${c.accentFrom} ${c.accentTo}`} />

      {/* ═══ PILLARS SECTION ═══ */}
      <section className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {c.pillars.map((item, i) => {
              const PIcon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -8 }}
                  className={`bg-ndfm-surface border ${c.accentBorder} rounded-3xl p-7 group hover:shadow-[0_20px_60px_rgba(0,0,0,0.4)] transition-all duration-500 relative overflow-hidden`}
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} style={{ background: c.accentGlow }} />
                  <div className={`w-14 h-14 rounded-2xl ${c.accentBg} border ${c.accentBorder} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    <PIcon size={24} className={c.accentText} />
                  </div>
                  <h3 className={`font-serif font-bold text-white text-[18px] mb-2 group-hover:${c.accentText} transition-colors`}>{item.title}</h3>
                  <p className="font-sans text-white/50 text-[13px] leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ CUSTOM SECTIONS ═══ */}
      {c.sections?.map((SectionComp, i) => <SectionComp key={i} />)}

      {/* ═══ PRAYER WALL ═══ */}
      <MinistryPrayerWall ministryId={c.id} accentText={c.accentText} accentBg={c.accentBg} accentBorder={c.accentBorder} accentGlow={c.accentGlow} />

      {/* ═══ MULTIMEDIA LIBRARY ═══ */}
      <MinistryMediaLibrary ministryId={c.id} accentText={c.accentText} accentBg={c.accentBg} accentBorder={c.accentBorder} />

      {/* ═══ CAMPUS INFO ═══ */}
      {currentCampus && (
        <section className="py-8 px-6 lg:px-20">
          <div className="max-w-[1200px] mx-auto">
            <div className={`bg-ndfm-surface border ${c.accentBorder} rounded-2xl p-5 flex items-center gap-4`}>
              <div className={`w-12 h-12 rounded-xl ${c.accentBg} flex items-center justify-center shrink-0`}>
                <Icon size={20} className={c.accentText} />
              </div>
              <div>
                <p className="font-sans text-[10px] font-black tracking-[3px] text-white/40 uppercase">TU CAMPUS</p>
                <p className="font-serif font-bold text-white text-[16px]">{currentCampus.name} — {c.title}</p>
                {currentCampus.pastor_name && <p className="font-sans text-white/40 text-[11px]">Pastor: {currentCampus.pastor_name}</p>}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══ REGISTRATION FORM ═══ */}
      <section className="py-16 px-6 lg:px-20">
        <div className="max-w-[700px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`bg-gradient-to-br from-[#1A1714] to-ndfm-surface border ${c.accentBorder} rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden`}
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-30" style={{ background: c.accentGlow }} />
            
            {sent ? (
              <div className="text-center py-10 relative z-10">
                <CheckCircle2 size={72} className="text-emerald-400 mx-auto mb-6" />
                <h3 className="font-serif font-bold text-white text-[28px] mb-2">{c.form.successTitle}</h3>
                <p className="font-sans text-white/60 text-[16px]">{c.form.successMessage}</p>
                <button onClick={() => setSent(false)} className={`mt-6 ${c.accentText} text-[13px] hover:underline font-bold`}>Registrar otro</button>
              </div>
            ) : (
              <div className="relative z-10">
                <h3 className="font-serif font-black text-white text-[28px] mb-2">{c.form.title}</h3>
                <p className="font-sans text-white/50 text-[14px] mb-8">{c.form.subtitle}</p>
                <form onSubmit={handleRegister} className="space-y-4">
                  {c.form.fields.map(f => (
                    <input
                      key={f.key}
                      type={f.type || "text"}
                      required={f.required !== false}
                      value={form[f.key]}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="w-full px-5 py-4 bg-black/30 border border-white/10 rounded-2xl text-white text-[14px] focus:outline-none focus:border-ndfm-gold transition-colors"
                    />
                  ))}
                  <button type="submit" className={`w-full flex items-center justify-center gap-3 bg-gradient-to-r ${c.accentFrom} ${c.accentTo} text-white font-sans font-black text-[15px] uppercase tracking-wider py-4 rounded-2xl shadow-lg hover:-translate-y-1 hover:shadow-xl transition-all mt-4`}>
                    {c.form.buttonLabel} <ArrowRight size={18} />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ═══ GAMIFICATION ═══ */}
      <section className="py-8 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto space-y-4">
          <MinistryDailyQuest ministryId={c.quest.id} questTitle={c.quest.title} questDescription={c.quest.description} xpReward={c.quest.xp} />
          <MinistryBadges ministryType={c.badgeType} />
          <MinistryQuickActions title={c.quickActionsTitle} actions={c.quickActions} />
        </div>
      </section>

      <div className="px-6 lg:px-20 pb-16">
        <div className="max-w-[1200px] mx-auto">
          <MinistryProgressPanel ministryId={c.pageId} categoryName={c.progressCategory} title={c.progressTitle} />
        </div>
      </div>

      <Footer />
    </div>
  );
}