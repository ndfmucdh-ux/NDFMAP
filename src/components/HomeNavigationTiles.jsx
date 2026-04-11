import { useNavigate } from "react-router-dom";
import { 
  BookOpen, MessageSquare, Users, Heart, Calendar, Play, 
  GraduationCap, Map, Award, Mic, HandHeart, Church, ClipboardList 
} from "lucide-react";

const CATEGORIES = [
  {
    title: "Mensajes",
    color: "from-amber-500 to-orange-600",
    items: [
      { icon: Mic, label: "Predicaciones", href: "/blog-predicaciones" },
      { icon: BookOpen, label: "Series", href: "/series-predicaciones" },
      { icon: Users, label: "Predicadores", href: "/predicadores" },
      { icon: Play, label: "Galería", href: "/galeria" },
    ]
  },
  {
    title: "Comunidad",
    color: "from-sky-500 to-blue-600",
    items: [
      { icon: BookOpen, label: "Biblia", href: "/biblia" },
      { icon: BookOpen, label: "Devocionales", href: "/devocionales" },
      { icon: BookOpen, label: "Planes Lectura", href: "/planes-lectura" },
      { icon: MessageSquare, label: "Chat", href: "/chat" },
      { icon: Heart, label: "Oración", href: "/oracion" },
      { icon: Heart, label: "Círculos", href: "/circulos-oracion" },
      { icon: Map, label: "Casas de Vida", href: "/casas-de-vida" },
      { icon: GraduationCap, label: "Rutas", href: "/rutas" },
      { icon: BookOpen, label: "Notas", href: "/notas" },
      { icon: Users, label: "Directorio", href: "/directorio" },
      { icon: Award, label: "Testimonios", href: "/testimonios" },
      { icon: ClipboardList, label: "Encuestas", href: "/encuestas" },
    ]
  },
  {
    title: "Ministerios",
    color: "from-purple-500 to-violet-600",
    items: [
      { icon: Church, label: "SuperKids", href: "/superkids" },
      { icon: Users, label: "YouthVerse", href: "/youthverse" },
      { icon: Heart, label: "Hijas del Rey", href: "/hijas-del-rey" },
      { icon: Users, label: "Hijos del Rey", href: "/hijos-del-rey" },
      { icon: Heart, label: "Matrimonios", href: "/matrimonios" },
      { icon: HandHeart, label: "Voluntarios", href: "/voluntarios" },
      { icon: GraduationCap, label: "Mentoría", href: "/ministerio-mentores" },
      { icon: GraduationCap, label: "Discipulado", href: "/clases-discipulado" },
    ]
  },
  {
    title: "Eventos & Más",
    color: "from-emerald-500 to-teal-600",
    items: [
      { icon: Calendar, label: "Calendario", href: "/calendario" },
      { icon: Play, label: "En Vivo", href: "/transmision" },
      { icon: HandHeart, label: "Dar", href: "/donaciones" },
      { icon: BookOpen, label: "Noticias", href: "/noticias" },
      { icon: BookOpen, label: "Biblioteca", href: "/biblioteca" },
      { icon: Users, label: "Nuevos", href: "/nuevos-creyentes" },
    ]
  }
];

export default function HomeNavigationTiles() {
  const navigate = useNavigate();

  return (
    <section className="py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="space-y-4">
        {CATEGORIES.map(cat => (
          <div key={cat.title}>
            <h3 className="font-sans text-[11px] font-bold text-white/40 uppercase tracking-[2px] mb-3 px-1">{cat.title}</h3>
            <div className="grid grid-cols-4 gap-2">
              {cat.items.map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.href} onClick={() => { navigate(item.href); window.scrollTo(0, 0); }}
                    className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl bg-ndfm-surface border border-white/6 hover:border-ndfm-gold/30 active:scale-95 transition-all">
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-md`}>
                      <Icon size={16} className="text-white" />
                    </div>
                    <span className="font-sans text-[9px] font-semibold text-white/60 text-center leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}