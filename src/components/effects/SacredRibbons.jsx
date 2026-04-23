import { useEffect, useRef } from "react";

const BRANDS = ["Divine Designs", "Holy DNA", "UCDH Collective", "NDFM"];

/**
 * Sacred flowing ribbon/strand overlay with embedded branding.
 * Pure CSS animations — GPU-accelerated, respects prefers-reduced-motion.
 */
export default function SacredRibbons() {
  const containerRef = useRef(null);

  useEffect(() => {
    const handleMouse = (e) => {
      if (!containerRef.current) return;
      const strands = containerRef.current.querySelectorAll("[data-strand]");
      const x = (e.clientX / window.innerWidth) * 8 - 4;
      strands.forEach((strand, i) => {
        strand.style.setProperty("--mouse-x", `${x * (i + 1) * 0.6}px`);
      });
    };
    window.addEventListener("mousemove", handleMouse, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {/* Strand 1: Diagonal flowing ribbon */}
      <div data-strand className="sacred-strand sacred-strand-1">
        {BRANDS.map((b, i) => <span key={i} className="sacred-brand-text">{b}</span>)}
      </div>
      {/* Strand 2: Bottom wave */}
      <div data-strand className="sacred-strand sacred-strand-2">
        {[...BRANDS].reverse().map((b, i) => <span key={i} className="sacred-brand-text">{b}</span>)}
      </div>
      {/* Strand 3: Vertical light beam */}
      <div data-strand className="sacred-strand sacred-strand-3">
        {BRANDS.map((b, i) => <span key={i} className="sacred-brand-text sacred-brand-text-sm">{b}</span>)}
      </div>
    </div>
  );
}