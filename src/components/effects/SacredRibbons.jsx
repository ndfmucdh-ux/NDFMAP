import { useEffect, useRef } from "react";

/**
 * Large, fluid, vertical flowing stripes inspired by UCDH University's
 * stage-light aesthetic — bold, wide, parallel bars with gentle sway,
 * glow and opacity pulsing.  Adapted to NDFM gold/amber palette.
 */

const STRIPES = [
  { left: "4%",  w: "3.5%", color: "rgba(209,171,92,0.22)", delay: "0s",   dur: "22s" },
  { left: "12%", w: "2.5%", color: "rgba(245,224,173,0.14)", delay: "-4s",  dur: "26s" },
  { left: "22%", w: "4%",   color: "rgba(251,191,36,0.18)",  delay: "-8s",  dur: "20s" },
  { left: "35%", w: "2%",   color: "rgba(209,171,92,0.12)",  delay: "-12s", dur: "28s" },
  { left: "50%", w: "3%",   color: "rgba(234,179,8,0.16)",   delay: "-3s",  dur: "24s" },
  { left: "62%", w: "4.5%", color: "rgba(245,224,173,0.13)", delay: "-10s", dur: "21s" },
  { left: "75%", w: "2.5%", color: "rgba(209,171,92,0.2)",   delay: "-6s",  dur: "25s" },
  { left: "86%", w: "3%",   color: "rgba(251,191,36,0.15)",  delay: "-14s", dur: "23s" },
  { left: "94%", w: "2%",   color: "rgba(209,171,92,0.1)",   delay: "-2s",  dur: "27s" },
];

const BRANDS = ["Divine Designs", "Holy DNA", "UCDH Collective", "NDFM"];

export default function SacredRibbons() {
  const ref = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      if (!ref.current) return;
      const x = ((e.clientX / window.innerWidth) - 0.5) * 12;
      ref.current.style.setProperty("--stripe-shift", `${x}px`);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      className="absolute inset-0 pointer-events-none overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
      style={{ "--stripe-shift": "0px" }}
    >
      {STRIPES.map((s, i) => (
        <div
          key={i}
          className="sacred-vstripe"
          style={{
            left: s.left,
            width: s.w,
            background: `linear-gradient(to bottom, transparent 0%, ${s.color} 25%, ${s.color} 75%, transparent 100%)`,
            animationDuration: s.dur,
            animationDelay: s.delay,
          }}
        />
      ))}

      {/* Floating brand text layer */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex gap-12 opacity-[0.06] rotate-[-8deg] scale-150">
          {BRANDS.map((b, i) => (
            <span key={i} className="sacred-brand-text text-[14px] md:text-[18px]">{b}</span>
          ))}
        </div>
      </div>
    </div>
  );
}