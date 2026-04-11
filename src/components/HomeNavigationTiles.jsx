import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  BookOpen, MessageSquare, Users, Heart, Calendar, Play, 
  GraduationCap, Map, Award, Mic, HandHeart, Church, ClipboardList, FileText, 
  ChevronRight, ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = [
  {
    title: "Mensajes",
    icon: Mic,
    gradient: "from-amber-500 to-orange-600",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=80",
    items: [
      { icon: Mic, label: "Predicaciones", href: "/blog-predicaciones" },
      { icon: BookOpen, label: "Series", href: "/series-predicaciones" },
      { icon: Users, label: "Predicadores", href: "/predicadores" },
      { icon: Play, label: "Galería", href: "/galeria" },
    ]
  },
  {
    title: "Comunidad",
    icon: Heart,
    gradient: "from-sky-500 to-blue-600",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80",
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
      { icon: FileText, label: "Formularios", href: "/formularios" },
    ]
  },
  {
    title: "Ministerios",
    icon: Church,
    gradient: "from-purple-500 to-violet-600",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=600&q=80",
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
    icon: Calendar,
    gradient: "from-emerald-500 to-teal-600",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80",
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
  const [expandedCat, setExpandedCat] = useState(null);

  return (
    <section className="py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="space-y-3">
        {CATEGORIES.map(cat => {
          const CatIcon = cat.icon;
          const isOpen = expandedCat === cat.title;

          return (
            <div key={cat.title} className="overflow-hidden rounded-2xl border border-white/8 bg-ndfm-surface transition-all duration-300 hover:border-white/15">
              {/* Category Header — always visible */}
              <button 
                onClick={() => setExpandedCat(isOpen ? null : cat.title)}
                className="w-full flex items-center gap-4 p-4 group"
              >
                <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-md">
                  <img src={cat.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-70`} />
                  <CatIcon size={22} className="absolute inset-0 m-auto text-white drop-shadow" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-serif font-bold text-white text-[16px] group-hover:text-ndfm-gold transition-colors">{cat.title}</h3>
                  <p className="font-sans text-[11px] text-white/35">{cat.items.length} secciones</p>
                </div>
                <div className={`w-8 h-8 rounded-full bg-white/5 flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-ndfm-gold/15 rotate-180' : ''}`}>
                  <ChevronDown size={16} className={`transition-colors ${isOpen ? 'text-ndfm-gold' : 'text-white/30'}`} />
                </div>
              </button>

              {/* Expanded Items Grid */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-1 border-t border-white/5">
                      <div className="grid grid-cols-4 gap-2">
                        {cat.items.map(item => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.href}
                              onClick={() => { navigate(item.href); window.scrollTo(0, 0); }}
                              className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl bg-black/20 border border-white/5 hover:border-ndfm-gold/30 hover:bg-ndfm-gold/5 active:scale-95 transition-all"
                            >
                              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cat.gradient} flex items-center justify-center shadow-sm`}>
                                <Icon size={15} className="text-white" />
                              </div>
                              <span className="font-sans text-[9px] font-semibold text-white/55 text-center leading-tight">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}