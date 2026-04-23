import { motion } from "framer-motion";

/**
 * Wrap any content section in staggered scroll-reveal animation.
 * delay: base delay in seconds
 * direction: "up" | "left" | "right" | "scale"
 */
export default function AnimatedSection({ children, delay = 0, direction = "up", className = "" }) {
  const variants = {
    up: { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } },
    left: { hidden: { opacity: 0, x: -40 }, visible: { opacity: 1, x: 0 } },
    right: { hidden: { opacity: 0, x: 40 }, visible: { opacity: 1, x: 0 } },
    scale: { hidden: { opacity: 0, scale: 0.92 }, visible: { opacity: 1, scale: 1 } },
  };

  const v = variants[direction] || variants.up;

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      variants={v}
      className={className}
    >
      {children}
    </motion.div>
  );
}