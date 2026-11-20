import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const GOLD_BORDER = { borderColor: "rgba(217,185,114,0.35)" };

/** One numbered step of a guided path: gold ring number, title, short text and one link. */
export default function StepCard({ num, icon: Icon, title, desc, action, to }) {
  return (
    <article className="gold-glow relative flex gap-4 rounded-2xl border bg-calm-paper p-5" style={GOLD_BORDER}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border font-display text-lg text-[#D9B972]" style={{ borderColor: "#D9B972" }}>{num}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Icon size={18} strokeWidth={1.4} className="text-[#D9B972]" />
          <h3 className="font-display text-xl leading-tight text-calm-ink">{title}</h3>
        </div>
        <p className="mt-1.5 font-body text-sm leading-relaxed text-calm-muted">{desc}</p>
        <Link to={to} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-body text-xs font-semibold uppercase tracking-wider text-[#D9B972]">{action}<ArrowRight size={14} /></Link>
      </div>
    </article>
  );
}