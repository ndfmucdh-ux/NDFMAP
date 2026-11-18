import Nav from "../Nav";
import MobileHeader from "../MobileHeader";
import BackButton from "../BackButton";
import EditableHeader from "../EditableHeader";
import { useEmbeddedSpace } from '@/components/remodel/EmbeddedSpaceContext';
import { useLanguage } from '@/context/LanguageContext';

/**
 * World-class immersive hero for all major pages.
 * Replaced 3 framer-motion infinite JS loops with CSS-only ambient glow.
 * Background scale-in uses CSS animation instead of motion.div.
 */
export default function PageHero({ pageId, icon, tag, tagEn, title, titleEn, subtitle, subtitleEn, image, mobileTitle, mobileTitleEn, backFallback = "/", children }) {
  const embedded = useEmbeddedSpace();
  const { lang } = useLanguage();
  const copy = (es, en) => lang === 'en' ? en || es : es;
  if (embedded) return children ? <div className="py-3">{children}</div> : null;
  return (
    <>
      <Nav />
      <MobileHeader title={copy(mobileTitle || title, mobileTitleEn || titleEn)} />
      <div className="legacy-photo-hero relative overflow-hidden">
        {/* Ambient gradient orbs — pure CSS, no JS animation loops */}
        <div className="absolute top-20 -left-20 w-[400px] h-[400px] rounded-full bg-calm-sage/[0.08] blur-[100px] hidden lg:block" />
        <div className="absolute bottom-0 -right-20 w-[300px] h-[300px] rounded-full bg-calm-accent/[0.06] blur-[80px] hidden lg:block" />

        <div className="legacy-page-hero relative z-10 py-28 pt-36 px-6 text-center">
          <div className="max-w-[680px] mx-auto hidden lg:block mb-4">
            <BackButton fallback={backFallback} />
          </div>
          <EditableHeader
            pageId={pageId}
            icon={icon}
            defaultTag={copy(tag, tagEn)}
            defaultTitle={copy(title, titleEn)}
            defaultSubtitle={copy(subtitle, subtitleEn)}
            defaultImage={image}
          />
          {children}
        </div>

        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-calm-sage/30 to-transparent" />
      </div>
    </>
  );
}