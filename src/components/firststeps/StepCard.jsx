import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const GOLD_BORDER = { borderColor: "rgba(217,185,114,0.35)" };

/** Whole-card CTA: gentle gold pulse, lift on hover, press-in on tap, arrow slides forward. */
export default function StepCard({ num, icon: Icon, title, desc, action, to }) {
  return (
    <Link to={to} className="calm-tile-pulse gold-glow group relative flex gap-4 rounded-2xl border bg-calm-paper p-5 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none" style={GOLD_BORDER}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border font-display text-lg text-[#D9B972] transition-colors group-hover:bg-[#D9B972] group-hover:text-[#1c1a18]" style={{ borderColor: "#D9B972" }}>{num}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Icon size={18} strokeWidth={1.4} className="text-[#D9B972]" />
          <h3 className="font-display text-xl leading-tight text-calm-ink">{title}</h3>
        </div>
        <p className="mt-1.5 font-body text-sm leading-relaxed text-calm-muted">{desc}</p>
        <span className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-body text-xs font-semibold uppercase tracking-wider text-[#D9B972]">{action}<ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1.5 motion-reduce:transition-none" /></span>
      </div>
    </Link>
  );
}