import { useNavigate } from "react-router-dom";
import AnimatedIcon from "../AnimatedIcon";

const SECTIONS = [
  { label: "Celebraciones", href: "/service-planner", icon: "Calendar", color: "text-violet-400 bg-violet-500/10 border-violet-500/15" },
  { label: "Personas", href: "/people-crm", icon: "Users", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/15" },
  { label: "Check-In", href: "/checkin", icon: "ScanLine", color: "text-sky-400 bg-sky-500/10 border-sky-500/15" },
  { label: "Voluntarios", href: "/panel-voluntarios", icon: "Heart", color: "text-pink-400 bg-pink-500/10 border-pink-500/15" },
  { label: "A/V Team", href: "/av-team", icon: "Tv", color: "text-blue-400 bg-blue-500/10 border-blue-500/15" },
  { label: "Producción", href: "/production-team", icon: "Clapperboard", color: "text-orange-400 bg-orange-500/10 border-orange-500/15" },
  { label: "Floor Mgr", href: "/floor-managers", icon: "Footprints", color: "text-teal-400 bg-teal-500/10 border-teal-500/15" },
  { label: "Pastoral", href: "/admin/pastoral", icon: "MessageSquare", color: "text-rose-400 bg-rose-500/10 border-rose-500/15" },
  { label: "Reportes", href: "/admin/reportes", icon: "BarChart3", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/15" },
  { label: "Guardería", href: "/guarderia", icon: "Baby", color: "text-amber-400 bg-amber-500/10 border-amber-500/15" },
  { label: "Sembrar", href: "/donaciones", icon: "DollarSign", color: "text-green-400 bg-green-500/10 border-green-500/15" },
  { label: "Multi-Campus", href: "/campus", icon: "MapPin", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/15" },
];

import { Calendar, Users, ScanLine, Heart, Tv, Clapperboard, Footprints, MessageSquare, BarChart3, Baby, DollarSign, MapPin } from "lucide-react";
const ICON_MAP = { Calendar, Users, ScanLine, Heart, Tv, Clapperboard, Footprints, MessageSquare, BarChart3, Baby, DollarSign, MapPin };

export default function LuminaQuickNav() {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
      {SECTIONS.map(s => {
        const Icon = ICON_MAP[s.icon];
        return (
          <button key={s.label} onClick={() => { navigate(s.href); window.scrollTo(0, 0); }}
            className={`flex flex-col items-center gap-1.5 py-3 px-1 rounded-2xl border border-[#D9B972]/30 bg-[#0d0c0b] gold-glow relative active:scale-[0.97] transition-transform`}>
            <Icon size={18} className="text-[#D9B972]" />
            <span className="font-sans text-[9px] font-semibold text-center leading-tight text-white/80">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}