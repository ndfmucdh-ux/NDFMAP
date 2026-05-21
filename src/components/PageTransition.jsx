import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Native iOS-style page transitions.
 * - Forward (PUSH): new page slides in from the right
 * - Back (POP): old page slides out to the right (back-swipe feel)
 * - Tab switch (REPLACE): cross-fade only — no horizontal motion
 *
 * Desktop and reduced-motion users get a simple opacity fade.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const navType = useNavigationType(); // 'PUSH' | 'POP' | 'REPLACE'
  const [isMobile, setIsMobile] = useState(false);
  const [reduced, setReduced] = useState(false);

  // Track direction so POP animates correctly
  const prevPathRef = useRef(location.pathname);
  const directionRef = useRef(0); // 1 = forward, -1 = back, 0 = none

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setIsMobile(mq.matches);
      setReduced(rm.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    rm.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      rm.removeEventListener("change", apply);
    };
  }, []);

  useEffect(() => {
    if (navType === "POP") directionRef.current = -1;
    else if (navType === "PUSH") directionRef.current = 1;
    else directionRef.current = 0;
    prevPathRef.current = location.pathname;
  }, [location.pathname, navType]);

  // Desktop or reduced motion: no transition wrapper (avoid layout cost)
  if (!isMobile || reduced) {
    return children;
  }

  const dir = directionRef.current;
  const variants = {
    initial: dir === 0
      ? { opacity: 0 }
      : { x: dir === 1 ? "100%" : "-25%", opacity: dir === 1 ? 1 : 0.6 },
    animate: { x: 0, opacity: 1 },
    exit: dir === 0
      ? { opacity: 0 }
      : { x: dir === 1 ? "-25%" : "100%", opacity: dir === 1 ? 0.6 : 1 },
  };

  return (
    <AnimatePresence mode="sync" initial={false}>
      <motion.div
        key={location.pathname}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants}
        transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
        style={{
          willChange: "transform, opacity",
          minHeight: "100vh",
          backgroundColor: "#171411",
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}