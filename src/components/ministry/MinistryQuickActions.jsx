import { useNavigate } from "react-router-dom";
import { BookOpen, Heart, MessageSquare, QrCode } from "lucide-react";

const DEFAULT_ACTIONS = [
  { label: "Devocional", icon: BookOpen, href: "/devocionales", color: "from-purple-500/15 to-purple-500/5 border-purple-500/20 text-purple-400" },
  { label: "Oración", icon: Heart, href: "/oracion", color: "from-rose-500/15 to-rose-500/5 border-rose-500/20 text-rose-400" },
  { label: "Comunidad", icon: MessageSquare, href: "/chat", color: "from-sky-500/15 to-sky-500/5 border-sky-500/20 text-sky-400" },
  { label: "Check-In", icon: QrCode, href: "/checkin", color: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 text-emerald-400" },
];

export default function MinistryQuickActions({ actions = DEFAULT_ACTIONS, title = "Acciones Rápidas" }) {
  const navigate = useNavigate();

  return (
    <div className="mt-10">
      <h3 className="font-sans text-[10px] font-black text-white/35 uppercase tracking-[3px] mb-4">{title}</h3>
      <div className="grid grid-cols-4 gap-3">
        {actions.map(a => {
          const Icon = a.icon;
          return (
            <button
              key={a.label}
              onClick={() => { navigate(a.href); window.scrollTo(0, 0); }}
              className={`flex flex-col items-center gap-2 py-4 px-2 rounded-2xl border bg-gradient-to-br transition-all active:scale-95 ${a.color}`}
            >
              <Icon size={20} />
              <span className="font-sans text-[10px] font-bold text-white/60">{a.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}