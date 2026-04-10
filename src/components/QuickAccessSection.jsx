import { useNavigate } from "react-router-dom";
import { Calendar, Play, BookOpen, Heart, Download, MessageCircle, Users, Edit3, ClipboardCheck, Gift } from "lucide-react";

const ITEMS = [
  { icon: Gift, label: "Dar", href: "/donaciones" },
  { icon: MessageCircle, label: "Mensajes", href: "/mensajes-hub" },
  { icon: Users, label: "Ministerios", href: "/ministerios-hub" },
  { icon: Calendar, label: "Eventos", href: "/calendario" },
  { icon: ClipboardCheck, label: "Check-in", href: "/asistencia" },
  { icon: Play, label: "En Vivo", href: "/transmision" },
  { icon: BookOpen, label: "Biblia", href: "/biblia" },
  { icon: BookOpen, label: "Devocionales", href: "/devocionales" },
  { icon: Heart, label: "Oración", href: "/oracion" },
  { icon: Edit3, label: "Notas", href: "/notas" },
  { icon: Download, label: "Recursos", href: "/descargas" },
];

export default function QuickAccessSection() {
  const navigate = useNavigate();
  return (
    <section className="py-8 px-6 lg:px-20 bg-ndfm-deeper border-b border-[rgba(209,171,92,0.08)]">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex gap-3 overflow-x-auto pb-2 justify-start lg:justify-center scrollbar-hide">
          {ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.label} onClick={() => { navigate(item.href); window.scrollTo({ top: 0 }); }} className="flex flex-col items-center gap-2 px-5 py-3 rounded-xl bg-ndfm-surface border border-[rgba(209,171,92,0.1)] hover:border-[rgba(209,171,92,0.4)] hover:bg-[rgba(209,171,92,0.05)] transition-all duration-200 flex-shrink-0 min-w-[72px]">
                <Icon size={18} className="text-ndfm-gold" />
                <span className="font-sans text-[10px] font-semibold text-white/60 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}