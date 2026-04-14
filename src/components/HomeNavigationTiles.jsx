import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  BookOpen, MessageSquare, Users, Heart, Calendar, Play, 
  GraduationCap, Map, Award, Mic, HandHeart, Church, ClipboardList, FileText, Flame,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = [
  {
    title: "Mensajes",
    subtitle: "Predicaciones, series y galería",
    gradient: "from-amber-500 to-orange-600",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=80",
    items: [
      { icon: Mic, label: "Predicaciones", href: "/blog-predicaciones", image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=80" },
      { icon: BookOpen, label: "Series", href: "/series-predicaciones", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=80" },
      { icon: Users, label: "Predicadores", href: "/predicadores", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=80" },
      { icon: Play, label: "Galería", href: "/galeria", image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80" },
    ]
  },
  {
    title: "Comunidad",
    subtitle: "Biblia, oración, chat y más",
    gradient: "from-sky-500 to-blue-600",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
    items: [
      { icon: BookOpen, label: "Biblia", href: "/biblia", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=80" },
      { icon: BookOpen, label: "Devocionales", href: "/devocionales", image: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=400&q=80" },
      { icon: BookOpen, label: "Planes Lectura", href: "/planes-lectura", image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400&q=80" },
      { icon: MessageSquare, label: "Chat", href: "/chat", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=80" },
      { icon: Heart, label: "Oración", href: "/oracion", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80" },
      { icon: Heart, label: "Círculos", href: "/circulos-oracion", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=80" },
      { icon: Map, label: "Casas de Vida", href: "/casas-de-vida", image: "https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?w=400&q=80" },
      { icon: GraduationCap, label: "Rutas", href: "/rutas", image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&q=80" },
      { icon: BookOpen, label: "Notas", href: "/notas", image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=400&q=80" },
      { icon: Users, label: "Directorio", href: "/directorio", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&q=80" },
      { icon: Flame, label: "Muro de Fe", href: "/muro-de-fe", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80" },
      { icon: ClipboardList, label: "Encuestas", href: "/encuestas", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=80" },
      { icon: FileText, label: "Formularios", href: "/formularios", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=80" },
      { icon: Map, label: "Guía Virtual", href: "/virtual-tour", image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=80" },
    ]
  },
  {
    title: "Ministerios",
    subtitle: "Todos los ministerios de la iglesia",
    gradient: "from-purple-500 to-violet-600",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=800&q=80",
    items: [
      { icon: Church, label: "SuperKids", href: "/superkids", image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=80" },
      { icon: Users, label: "YouthVerse", href: "/youthverse", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80" },
      { icon: Heart, label: "Hijas del Rey", href: "/hijas-del-rey", image: "https://images.unsplash.com/photo-1516585427167-9f4af9627e6c?w=400&q=80" },
      { icon: Users, label: "Hijos del Rey", href: "/hijos-del-rey", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=80" },
      { icon: Heart, label: "Matrimonios", href: "/matrimonios", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=80" },
      { icon: HandHeart, label: "Voluntarios", href: "/voluntarios", image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400&q=80" },
      { icon: GraduationCap, label: "Mentoría", href: "/ministerio-mentores", image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&q=80" },
      { icon: GraduationCap, label: "Discipulado", href: "/clases-discipulado", image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&q=80" },
    ]
  },
  {
    title: "Eventos & Más",
    subtitle: "Calendario, en vivo y recursos",
    gradient: "from-emerald-500 to-teal-600",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    items: [
      { icon: Calendar, label: "Calendario", href: "/calendario", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80" },
      { icon: Play, label: "En Vivo", href: "/transmision", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=80" },
      { icon: HandHeart, label: "Dar", href: "/donaciones", image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400&q=80" },
      { icon: BookOpen, label: "Noticias", href: "/noticias", image: "https://images.unsplash.com/photo-1504711434969-e33886168d5c?w=400&q=80" },
      { icon: BookOpen, label: "Biblioteca", href: "/biblioteca", image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80" },
      { icon: Users, label: "Nuevos", href: "/nuevos-creyentes", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&q=80" },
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
          const CatIcon = cat.items[0]?.icon;
          const isOpen = expandedCat === cat.title;

          return (
            <div key={cat.title} className="overflow-hidden rounded-2xl border border-white/8 bg-ndfm-surface transition-all duration-300 hover:border-white/15">
              {/* Category Header */}
              <button 
                onClick={() => setExpandedCat(isOpen ? null : cat.title)}
                className="w-full relative overflow-hidden group"
              >
                {/* Full-width cover image */}
                <div className="absolute inset-0">
                  <img src={cat.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/90 via-[#171411]/70 to-[#171411]/40" />
                </div>
                <div className="relative z-10 flex items-center gap-4 p-5">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.gradient} flex items-center justify-center shadow-lg shrink-0`}>
                    {CatIcon && <CatIcon size={22} className="text-white" />}
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-serif font-bold text-white text-[17px] group-hover:text-ndfm-gold transition-colors">{cat.title}</h3>
                    <p className="font-sans text-[11px] text-white/45">{cat.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-sans text-[10px] text-white/30 hidden sm:block">{cat.items.length} secciones</span>
                    <div className={`w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-ndfm-gold/20 rotate-180' : ''}`}>
                      <ChevronDown size={16} className={`transition-colors ${isOpen ? 'text-ndfm-gold' : 'text-white/40'}`} />
                    </div>
                  </div>
                </div>
              </button>

              {/* Expanded Items */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-4 pt-2 border-t border-white/5">
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                        {cat.items.map(item => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.href}
                              onClick={() => { navigate(item.href); window.scrollTo(0, 0); }}
                              className="group/item relative overflow-hidden rounded-xl border border-white/6 hover:border-ndfm-gold/30 active:scale-[0.97] transition-all h-[90px]"
                            >
                              {/* Item cover image */}
                              <img src={item.image} alt="" className="absolute inset-0 w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                              <div className={`absolute inset-0 bg-gradient-to-t from-[#0A0806] via-[#0A0806]/60 to-transparent opacity-90`} />
                              
                              <div className="relative z-10 flex flex-col items-center justify-end h-full pb-2.5 px-2">
                                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${cat.gradient} flex items-center justify-center shadow-md mb-1.5 opacity-90`}>
                                  <Icon size={14} className="text-white" />
                                </div>
                                <span className="font-sans text-[10px] font-bold text-white/80 text-center leading-tight">{item.label}</span>
                              </div>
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