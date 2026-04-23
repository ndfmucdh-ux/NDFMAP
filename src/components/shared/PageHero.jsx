import { motion } from "framer-motion";
import Nav from "../Nav";
import MobileHeader from "../MobileHeader";
import BackButton from "../BackButton";
import EditableHeader from "../EditableHeader";

/**
 * World-class immersive hero for all major pages.
 * Features: parallax layers, animated gradient orbs, staggered text reveal.
 */
export default function PageHero({ pageId, icon, tag, title, subtitle, image, mobileTitle, backFallback = "/", children }) {
  return (
    <>
      <Nav />
      <MobileHeader title={mobileTitle || title} />
      <div className="relative overflow-hidden">
        {/* Parallax background */}
        <motion.div
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img src={image} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/60 via-ndfm-dark/80 to-ndfm-dark" />
        </motion.div>

        {/* Animated gradient orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 20, ease: "easeInOut" }}
          className="absolute top-20 -left-20 w-[400px] h-[400px] rounded-full bg-ndfm-gold/[0.04] blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 25, 0] }}
          transition={{ repeat: Infinity, duration: 25, ease: "easeInOut" }}
          className="absolute bottom-0 -right-20 w-[300px] h-[300px] rounded-full bg-amber-500/[0.03] blur-[80px]"
        />

        <div className="relative z-10 py-28 pt-36 px-6 text-center">
          <div className="max-w-[680px] mx-auto hidden lg:block mb-4">
            <BackButton fallback={backFallback} />
          </div>
          <EditableHeader
            pageId={pageId}
            icon={icon}
            defaultTag={tag}
            defaultTitle={title}
            defaultSubtitle={subtitle}
            defaultImage={image}
          />
          {children}
        </div>

        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ndfm-gold/20 to-transparent" />
      </div>
    </>
  );
}